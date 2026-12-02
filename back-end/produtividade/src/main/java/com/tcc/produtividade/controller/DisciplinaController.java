package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.security.UserAccess;
import com.tcc.produtividade.services.DisciplinaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/disciplinas")
public class DisciplinaController {

    @Autowired
    private DisciplinaService disciplinaService;

    @PostMapping
    public ResponseEntity<?> salvar(
            @RequestBody Map<String, Object> payload,
            @AuthenticationPrincipal Long authenticatedUserId) {
        try {
            String nome = (String) payload.get("nome");
            if (payload.get("usuarioId") != null) {
                UserAccess.requireOwner(Long.valueOf(payload.get("usuarioId").toString()), authenticatedUserId);
            }

            Disciplina salva = disciplinaService.criarDisciplina(nome, authenticatedUserId);
            return ResponseEntity.ok(salva);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Disciplina>> listarPorUsuario(
            @PathVariable Long usuarioId,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(usuarioId, authenticatedUserId);
        return ResponseEntity.ok(disciplinaService.listarPorUsuario(authenticatedUserId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> editar(
            @PathVariable Long id,
            @RequestBody Disciplina dadosAtualizados,
            @AuthenticationPrincipal Long authenticatedUserId) {
        try {
            Disciplina disciplinaAtualizada = disciplinaService.editarDisciplina(
                    id,
                    dadosAtualizados.getNome(),
                    authenticatedUserId);
            return ResponseEntity.ok(disciplinaAtualizada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        disciplinaService.excluirPorId(id, authenticatedUserId);
        return ResponseEntity.noContent().build();
    }
}