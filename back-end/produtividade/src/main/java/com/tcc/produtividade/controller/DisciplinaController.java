package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.services.DisciplinaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/disciplinas")
// 🌟 CORREÇÃO: @CrossOrigin removido
public class DisciplinaController {

    @Autowired
    private DisciplinaService disciplinaService;

    @PostMapping
    public ResponseEntity<Disciplina> salvar(@RequestBody Map<String, Object> payload) {
        String nome = (String) payload.get("nome");
        Long usuarioId = Long.valueOf(payload.get("usuarioId").toString());

        Disciplina salva = disciplinaService.criarDisciplina(nome, usuarioId);
        return ResponseEntity.ok(salva);
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Disciplina>> listarPorUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(disciplinaService.listarPorUsuario(usuarioId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        disciplinaService.excluirPorId(id);
        return ResponseEntity.noContent().build();
    }
}