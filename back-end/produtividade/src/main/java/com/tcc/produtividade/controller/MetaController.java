package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.security.UserAccess;
import com.tcc.produtividade.services.MetaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/metas")
public class MetaController {

    @Autowired
    private MetaService metaService;

    @PostMapping
    public ResponseEntity<?> salvarMeta(
            @RequestBody Map<String, Object> payload,
            @AuthenticationPrincipal Long authenticatedUserId) {
        try {
            String nome = (String) payload.get("nome");
            int jaRealizado = Integer.parseInt(payload.get("jaRealizado").toString());
            int metaTotal = Integer.parseInt(payload.get("metaTotal").toString());
            String unidade = (String) payload.get("unidade");
            if (payload.get("usuarioId") != null) {
                UserAccess.requireOwner(Long.valueOf(payload.get("usuarioId").toString()), authenticatedUserId);
            }

            LocalDate prazoFinal = null;
            Object prazoObj = payload.get("prazoFinal");
            if (prazoObj != null && !prazoObj.toString().trim().isEmpty()) {
                prazoFinal = LocalDate.parse(prazoObj.toString().trim());
            }

            Meta metaSalva = metaService.criarMeta(nome, jaRealizado, metaTotal, unidade, prazoFinal, authenticatedUserId);
            return ResponseEntity.ok(metaSalva);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Meta>> listarPorUsuario(
            @PathVariable Long usuarioId,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(usuarioId, authenticatedUserId);
        List<Meta> metas = metaService.listarMetasPorUsuario(authenticatedUserId);
        return ResponseEntity.ok(metas);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> editar(
            @PathVariable Long id,
            @RequestBody Meta dadosAtualizados,
            @AuthenticationPrincipal Long authenticatedUserId) {
        try {
            Meta metaAtualizada = metaService.editarMeta(id, dadosAtualizados, authenticatedUserId);
            return ResponseEntity.ok(metaAtualizada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        metaService.excluirMeta(id, authenticatedUserId);
        return ResponseEntity.noContent().build();
    }
}