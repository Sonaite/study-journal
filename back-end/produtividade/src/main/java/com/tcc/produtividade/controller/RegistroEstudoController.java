package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.repositories.DisciplinaRepository;
import com.tcc.produtividade.services.RegistroEstudoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/registros")
public class RegistroEstudoController {

    @Autowired
    private RegistroEstudoService registroService;

    @Autowired
    private DisciplinaRepository disciplinaRepository;

    @PostMapping
    public ResponseEntity<RegistroEstudo> salvarRegistro(@RequestBody Map<String, Object> payload) {
        
        if (payload.get("disciplinaId") == null || payload.get("usuarioId") == null) {
            throw new IllegalArgumentException("Campos obrigatórios (disciplinaId ou usuarioId) estão faltando.");
        }

        RegistroEstudo registro = new RegistroEstudo();

        Long disciplinaId = Long.valueOf(payload.get("disciplinaId").toString());
        Disciplina disciplina = disciplinaRepository.findById(disciplinaId)
                .orElseThrow(() -> new RuntimeException("Disciplina não encontrada com o ID: " + disciplinaId));

        Long usuarioId = Long.valueOf(payload.get("usuarioId").toString());

        registro.setDisciplina(disciplina);
        registro.setData(LocalDate.parse(payload.get("data").toString()));
        registro.setTempoEstudado(Double.parseDouble(payload.get("tempoEstudado").toString()));
        
        if (payload.get("dificuldade") != null) {
            registro.setDificuldade(payload.get("dificuldade").toString());
        }
        if (payload.get("duracaoReal") != null) {
            registro.setDuracaoReal(payload.get("duracaoReal").toString());
        }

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