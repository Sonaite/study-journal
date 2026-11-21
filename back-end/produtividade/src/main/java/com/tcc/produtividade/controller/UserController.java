package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.security.UserAccess;
import com.tcc.produtividade.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UserController {

    @Autowired
    private UserService userService;

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizarPerfil(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId,
            @RequestBody Map<String, Object> payload) {
        UserAccess.requireOwner(id, authenticatedUserId);
        try {
            User atualizado = userService.atualizarPerfil(id, authenticatedUserId, payload);
            return ResponseEntity.ok(atualizado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}/senha")
    public ResponseEntity<?> alterarSenha(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId,
            @RequestBody Map<String, String> senhas) {
        UserAccess.requireOwner(id, authenticatedUserId);
        try {
            userService.alterarSenha(id, authenticatedUserId, senhas.get("senhaAtual"), senhas.get("novaSenha"));
            return ResponseEntity.noContent().build(); // HTTP 204 (Sucesso, sem conteúdo de retorno)
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluirConta(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(id, authenticatedUserId);
        try {
            userService.excluirConta(id, authenticatedUserId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}