package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Habito;
import com.tcc.produtividade.security.UserAccess;
import com.tcc.produtividade.services.HabitoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/habitos")
public class HabitoController {

    @Autowired
    private HabitoService habitoService;

    // Rota POST: Cria um hábito. JSON esperado: { "nome": "...", "frequencia": "...", "usuarioId": 5 }
    @PostMapping
    public ResponseEntity<?> salvarHabito(
            @RequestBody Map<String, Object> payload,
            @AuthenticationPrincipal Long authenticatedUserId) {
        String nome = (String) payload.get("nome");
        String frequencia = (String) payload.get("frequencia");
        try {
            if (payload.get("usuarioId") != null) {
                UserAccess.requireOwner(Long.valueOf(payload.get("usuarioId").toString()), authenticatedUserId);
            }

            Habito habitoSalvo = habitoService.criarHabito(nome, frequencia, authenticatedUserId);
            return ResponseEntity.ok(habitoSalvo);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Rota GET: Retorna a lista de hábitos de um usuário. Ex: /api/habitos/usuario/5
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Habito>> listarPorUsuario(
            @PathVariable Long usuarioId,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(usuarioId, authenticatedUserId);
        List<Habito> habitos = habitoService.listarHabitosPorUsuario(authenticatedUserId);
        return ResponseEntity.ok(habitos);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> editar(
            @PathVariable Long id,
            @RequestBody Habito dadosAtualizados,
            @AuthenticationPrincipal Long authenticatedUserId) {
        try {
            Habito habitoAtualizado = habitoService.editarHabito(
                    id,
                    dadosAtualizados.getNome(),
                    dadosAtualizados.getFrequencia(),
                    authenticatedUserId);
            return ResponseEntity.ok(habitoAtualizado);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Rota PUT: Alterna o status da bolinha do dia. JSON esperado: { "data": "2026-07-30" }
    @PutMapping("/{id}/toggle")
    public ResponseEntity<?> alternarDia(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload,
            @AuthenticationPrincipal Long authenticatedUserId) {
        try {
            LocalDate data = LocalDate.parse(payload.get("data")); // Converte o texto da data para o tipo LocalDate
            habitoService.alternarDiaHabito(id, data, authenticatedUserId);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Rota DELETE: Remove completamente o hábito e o seu histórico. Ex: DELETE /api/habitos/5
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        habitoService.excluirHabito(id, authenticatedUserId);
        return ResponseEntity.noContent().build();
    }
}