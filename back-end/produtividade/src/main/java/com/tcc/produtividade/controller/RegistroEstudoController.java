package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.security.UserAccess;
import com.tcc.produtividade.services.RegistroEstudoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/registros")
public class RegistroEstudoController {

    @Autowired
    private RegistroEstudoService registroService;

    @PostMapping
    public ResponseEntity<?> salvarRegistro(
            @RequestBody Map<String, Object> payload,
            @AuthenticationPrincipal Long authenticatedUserId) {
        
        if (payload.get("disciplinaId") == null || payload.get("usuarioId") == null) {
            throw new IllegalArgumentException("Campos obrigatórios (disciplinaId ou usuarioId) estão faltando.");
        }

        UserAccess.requireOwner(Long.valueOf(payload.get("usuarioId").toString()), authenticatedUserId);
        RegistroEstudo registro = new RegistroEstudo();
        Long disciplinaId = Long.valueOf(payload.get("disciplinaId").toString());

        registro.setData(LocalDate.parse(payload.get("data").toString()));
        registro.setTempoEstudado(Long.parseLong(payload.get("tempoEstudado").toString()));
        
        if (payload.get("dificuldade") != null) {
            String dificuldade = payload.get("dificuldade").toString();
            try {
                RegistroEstudoService.validarDificuldade(dificuldade);
                registro.setDificuldade(dificuldade);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(e.getMessage());
            }
        }

        RegistroEstudo salvo = registroService.criarRegistro(registro, disciplinaId, authenticatedUserId);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<RegistroEstudo>> listarPorUsuario(
            @PathVariable Long usuarioId,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(usuarioId, authenticatedUserId);
        return ResponseEntity.ok(registroService.listarPorUsuario(authenticatedUserId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        registroService.excluirPorId(id, authenticatedUserId);
        return ResponseEntity.noContent().build();
    }
}