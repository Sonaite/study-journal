package com.tcc.produtividade.controller;

import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.services.MetaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/metas")
@CrossOrigin(origins = "*") // Permite que o front-end acesse essa rota sem erro de CORS
public class MetaController {

    @Autowired
    private MetaService metaService;

    // Rota POST: Cria uma meta. O front envia um JSON com { "descricao": "...", "usuarioId": 5 }
    @PostMapping
    public ResponseEntity<Meta> salvarMeta(@RequestBody Map<String, Object> payload) {
        String nome = (String) payload.get("nome");
        Long usuarioId = Long.valueOf(payload.get("usuarioId").toString());

        Meta metaSalva = metaService.criarMeta(nome, usuarioId);
        return ResponseEntity.ok(metaSalva);
    }

    // Rota GET: Retorna a lista de metas de um usuário. Ex: /api/metas/usuario/5
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Meta>> listarPorUsuario(@PathVariable Long usuarioId) {
        List<Meta> metas = metaService.listarMetasPorUsuario(usuarioId);
        return ResponseEntity.ok(metas);
    }

    // Rota PUT: Atualiza a meta. O front chama ex: PUT /api/metas/5 enviando o objeto da meta atualizado
@PutMapping("/{id}")
public ResponseEntity<Meta> editar(@PathVariable Long id, @RequestBody Meta dadosAtualizados) {
    Meta metaAtualizada = metaService.editarMeta(id, dadosAtualizados);
    return ResponseEntity.ok(metaAtualizada);
}

// Rota DELETE: Exclui a meta. O front chama ex: DELETE /api/metas/5
@DeleteMapping("/{id}")
public ResponseEntity<Void> excluir(@PathVariable Long id) {
    metaService.excluirMeta(id);
    return ResponseEntity.noContent().build(); // Retorna status 204 (Sucesso, sem conteúdo)
}
};