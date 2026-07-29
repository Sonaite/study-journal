package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.services.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController // Habilita o suporte a retornos JSON padronizados (API RESTful)
@RequestMapping("/api/autenticacao") // Prefixo global do endpoint
@CrossOrigin(origins = "*") // Permite que o servidor React chame o Java sem problemas de CORS
public class AuthController {

    @Autowired
    private AuthService authService;

    // Endpoint POST: http://localhost:8080/api/autenticacao/cadastro
    @PostMapping("/cadastro")
    public ResponseEntity<?> registrar(@RequestBody User usuario) {
        try {
            User novoUsuario = authService.cadastrarUsuario(usuario);
            return ResponseEntity.ok(novoUsuario); // HTTP 200 com os dados do usuário
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage()); // HTTP 400 com o erro detalhado
        }
    }

    // Endpoint POST: http://localhost:8080/api/autenticacao/login
    @PostMapping("/login")
    public ResponseEntity<?> logar(@RequestBody User credenciais) {
        try {
            User usuarioAutenticado = authService.autenticarUsuario(credenciais.getEmail(), credenciais.getSenha());
            return ResponseEntity.ok(usuarioAutenticado); // Retorna a sessão válida do usuário
        } catch (Exception e) {
            // Retorna o status HTTP 401 (Não Autorizado) caso o login falhe
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }

    // Endpoint PUT: http://localhost:8080/api/autenticacao/completar-onboarding/{id}
    @PutMapping("/completar-onboarding/{id}")
    public ResponseEntity<?> completarOnboarding(@PathVariable Long id) {
        try {
            // Busca o usuário, altera o status e salva
            java.util.Optional<User> usuarioOpt = authService.BuscarPorId(id); // Criaremos esse método rápido no service
            if (usuarioOpt.isPresent()) {
                User usuario = usuarioOpt.get();
                usuario.setOnboardingComplete(true);
                authService.AtualizarUsuario(usuario); // Salva a alteração
                return ResponseEntity.ok(usuario);
            }
            return ResponseEntity.badRequest().body("Usuário não encontrado.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}