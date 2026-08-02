package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.services.MetaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/metas")
@CrossOrigin(origins = "*")
public class MetaController {

    @Autowired
    private MetaService metaService;

    @PostMapping
    public ResponseEntity<Meta> salvarMeta(@RequestBody Map<String, Object> payload) {
        String nome = (String) payload.get("nome");
        int jaRealizado = Integer.parseInt(payload.get("jaRealizado").toString());
        int metaTotal = Integer.parseInt(payload.get("metaTotal").toString());
        String unidade = (String) payload.get("unidade");
        Long usuarioId = Long.valueOf(payload.get("usuarioId").toString());
        
        LocalDate prazoFinal = null;
        Object prazoObj = payload.get("prazoFinal");
        if (prazoObj != null && !prazoObj.toString().trim().isEmpty()) {
            prazoFinal = LocalDate.parse(prazoObj.toString().trim());
        }

        Meta metaSalva = metaService.criarMeta(nome, jaRealizado, metaTotal, unidade, prazoFinal, usuarioId);
        return ResponseEntity.ok(metaSalva);
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Meta>> listarPorUsuario(@PathVariable Long usuarioId) {
        List<Meta> metas = metaService.listarMetasPorUsuario(usuarioId);
        return ResponseEntity.ok(metas);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Meta> editar(@PathVariable Long id, @RequestBody Meta dadosAtualizados) {
        Meta metaAtualizada = metaService.editarMeta(id, dadosAtualizados);
        return ResponseEntity.ok(metaAtualizada);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        metaService.excluirMeta(id);
        return ResponseEntity.noContent().build();
    }
}