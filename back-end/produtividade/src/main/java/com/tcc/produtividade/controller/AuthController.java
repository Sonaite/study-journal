package com.tcc.produtividade.controller;

import com.tcc.produtividade.dto.UserResponse;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.security.AuthenticatedUserDetails;
import com.tcc.produtividade.security.UserAccess;
import com.tcc.produtividade.services.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController // Habilita o suporte a retornos JSON padronizados (API RESTful)
@RequestMapping("/api/autenticacao") // Prefixo global do endpoint
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private SecurityContextRepository securityContextRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken csrfToken) {
        return Map.of("token", csrfToken.getToken());
    }

    @GetMapping("/sessao")
    public ResponseEntity<UserResponse> sessao(@AuthenticationPrincipal Long usuarioId) {
        return authService.BuscarPorId(usuarioId)
                .map(UserResponse::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(401).build());
    }

    // Endpoint POST: http://localhost:8080/api/autenticacao/cadastro
    @PostMapping("/cadastro")
    public ResponseEntity<?> registrar(@RequestBody User usuario) {
        try {
            User novoUsuario = authService.cadastrarUsuario(usuario);
            return ResponseEntity.ok(UserResponse.from(novoUsuario));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage()); // HTTP 400 com o erro detalhado
        }
    }

    // Endpoint POST: http://localhost:8080/api/autenticacao/login
    @PostMapping("/login")
    public ResponseEntity<?> logar(
            @RequestBody User credenciais,
            HttpServletRequest request,
            HttpServletResponse response) {
        try {
            Authentication verifiedAuthentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(
                            credenciais.getEmail(), credenciais.getSenha()));
            AuthenticatedUserDetails principal = (AuthenticatedUserDetails) verifiedAuthentication.getPrincipal();
            User usuarioAutenticado = authService.BuscarPorId(principal.getId())
                    .orElseThrow(() -> new IllegalStateException("Usuário autenticado não encontrado."));
            request.getSession(true);
            request.changeSessionId();

            Authentication authentication = UsernamePasswordAuthenticationToken.authenticated(
                    principal.getId(),
                    null,
                    verifiedAuthentication.getAuthorities());
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);
            securityContextRepository.saveContext(context, request, response);

            return ResponseEntity.ok(UserResponse.from(usuarioAutenticado));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(401).body(Map.of("message", "E-mail ou senha incorretos"));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }

    // Endpoint PUT: http://localhost:8080/api/autenticacao/completar-onboarding/{id}
    @PutMapping("/completar-onboarding/{id}")
    public ResponseEntity<?> completarOnboarding(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(id, authenticatedUserId);
        try {
            // Busca o usuário, altera o status e salva
            java.util.Optional<User> usuarioOpt = authService.BuscarPorId(id); // Criaremos esse método rápido no service
            if (usuarioOpt.isPresent()) {
                User usuario = usuarioOpt.get();
                usuario.setOnboardingComplete(true);
                authService.AtualizarUsuario(usuario); // Salva a alteração
                return ResponseEntity.ok(UserResponse.from(usuario));
            }
            return ResponseEntity.badRequest().body("Usuário não encontrado.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}