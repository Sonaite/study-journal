package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Habito;
import com.tcc.produtividade.services.HabitoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/habitos")
@CrossOrigin(origins = "*") // Permite que o front-end acesse essa rota sem erro de CORS
public class HabitoController {

    @Autowired
    private HabitoService habitoService;

    // Rota POST: Cria um hábito. JSON esperado: { "nome": "...", "frequencia": "...", "usuarioId": 5 }
    @PostMapping
    public ResponseEntity<Habito> salvarHabito(@RequestBody Map<String, Object> payload) {
        String nome = (String) payload.get("nome");
        String frequencia = (String) payload.get("frequencia");
        Long usuarioId = Long.valueOf(payload.get("usuarioId").toString());

        Habito habitoSalvo = habitoService.criarHabito(nome, frequencia, usuarioId);
        return ResponseEntity.ok(habitoSalvo);
    }

    // Rota GET: Retorna a lista de hábitos de um usuário. Ex: /api/habitos/usuario/5
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Habito>> listarPorUsuario(@PathVariable Long usuarioId) {
        List<Habito> habitos = habitoService.listarHabitosPorUsuario(usuarioId);
        return ResponseEntity.ok(habitos);
    }

    // Rota PUT: Alterna o status da bolinha do dia. JSON esperado: { "data": "2026-07-30" }
    @PutMapping("/{id}/toggle")
    public ResponseEntity<Void> alternarDia(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        LocalDate data = LocalDate.parse(payload.get("data")); // Converte o texto da data para o tipo LocalDate
        habitoService.alternarDiaHabito(id, data);
        return ResponseEntity.ok().build();
    }

    // Rota DELETE: Remove completamente o hábito e o seu histórico. Ex: DELETE /api/habitos/5
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        habitoService.excluirHabito(id);
        return ResponseEntity.noContent().build();
    }
}