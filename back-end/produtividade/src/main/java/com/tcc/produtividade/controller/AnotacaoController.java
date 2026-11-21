package com.tcc.produtividade.controller; // Verifique se no seu projeto está 'controller' ou 'controllers'

import com.tcc.produtividade.models.Anotacao;
import com.tcc.produtividade.security.UserAccess;
import com.tcc.produtividade.services.AnotacaoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController // Indica que esta classe responde requisições REST (retorna JSON)
@RequestMapping("/api/anotacoes") // Prefixo para todas as rotas desta classe
public class AnotacaoController {

    private final AnotacaoService service;

    public AnotacaoController(AnotacaoService service) {
        this.service = service;
    }

    // ROTA GET: Busca todas as anotações de um usuário específico pelo ID
    // Exemplo de requisição do React: GET /api/anotacoes/usuario/1
    @GetMapping("/usuario/{userId}")
    public ResponseEntity<List<Anotacao>> listarTodas(
            @PathVariable Long userId,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(userId, authenticatedUserId);
        return ResponseEntity.ok(service.listarTodasDoUsuario(authenticatedUserId));
    }

    // ROTA POST: Cria uma nova anotação associada ao usuário do ID informado
    // Exemplo de requisição do React: POST /api/anotacoes/usuario/1
    @PostMapping("/usuario/{userId}")
    public ResponseEntity<Anotacao> criar(
            @PathVariable Long userId,
            @RequestBody Anotacao anotacao,
            @AuthenticationPrincipal Long authenticatedUserId) {
        UserAccess.requireOwner(userId, authenticatedUserId);
        Anotacao novaAnotacao = service.salvar(anotacao, authenticatedUserId);
        return ResponseEntity.status(HttpStatus.CREATED).body(novaAnotacao);
    }

    // ROTA PUT: Atualiza a anotação inteira (passando o ID da anotação)
    // Exemplo: PUT /api/anotacoes/5
    @PutMapping("/{id}")
    public ResponseEntity<Anotacao> atualizar(
            @PathVariable Long id,
            @RequestBody Anotacao anotacao,
            @AuthenticationPrincipal Long authenticatedUserId) {
        return ResponseEntity.ok(service.atualizar(id, anotacao, authenticatedUserId));
    }

    // ROTA PATCH: Alterna o status de "fixada"
    // Exemplo: PATCH /api/anotacoes/5/fixar
    @PatchMapping("/{id}/fixar")
    public ResponseEntity<Anotacao> toggleFixar(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        return ResponseEntity.ok(service.toggleFixar(id, authenticatedUserId));
    }

    // ROTA DELETE: Exclui a anotação
    // Exemplo: DELETE /api/anotacoes/5
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id,
            @AuthenticationPrincipal Long authenticatedUserId) {
        service.excluir(id, authenticatedUserId);
        return ResponseEntity.noContent().build();
    }
}