package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.services.RegistroEstudoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/registros")
@CrossOrigin(origins = "*")
public class RegistroEstudoController {

    @Autowired
    private RegistroEstudoService registroService;

    @PostMapping
    public ResponseEntity<RegistroEstudo> salvarRegistro(@RequestBody Map<String, Object> payload) {
        RegistroEstudo registro = new RegistroEstudo();
        registro.setDisciplina((String) payload.get("disciplina"));
        registro.setData(LocalDate.parse(payload.get("data").toString()));
        registro.setTempoEstudado(Double.parseDouble(payload.get("tempoEstudado").toString()));
        registro.setDificuldade((String) payload.get("dificuldade"));
        registro.setDuracaoReal((String) payload.get("duracaoReal"));

        Long usuarioId = Long.valueOf(payload.get("usuarioId").toString());

        RegistroEstudo salvo = registroService.criarRegistro(registro, usuarioId);
        return ResponseEntity.ok(salvo);
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<RegistroEstudo>> listarPorUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(registroService.listarPorUsuario(usuarioId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        registroService.excluirPorId(id); 
        return ResponseEntity.noContent().build();
    }
}