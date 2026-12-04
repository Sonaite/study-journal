package com.tcc.produtividade.services;

import com.tcc.produtividade.models.Anotacao;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.AnotacaoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.security.UserAccess;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AnotacaoService {

    @Autowired
    private AnotacaoRepository anotacaoRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Anotacao> listarTodasDoUsuario(Long userId) {
        return anotacaoRepository.findByUserIdOrderByDataAtualizacaoDesc(userId);
    }

    @Transactional
    public Anotacao salvar(Anotacao anotacao, Long userId) {
        User usuario = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado com o ID: " + userId));

        Anotacao novaAnotacao = new Anotacao();
        novaAnotacao.setTitulo(anotacao.getTitulo());
        novaAnotacao.setConteudo(anotacao.getConteudo());
        novaAnotacao.setFixada(anotacao.isFixada());
        novaAnotacao.setUser(usuario);
        return anotacaoRepository.save(novaAnotacao);
    }

    @Transactional
    public Anotacao atualizar(Long id, Anotacao anotacaoAtualizada, Long authenticatedUserId) {
        Anotacao anotacaoExistente = anotacaoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Anotação não encontrada"));
        UserAccess.requireOwner(anotacaoExistente.getUser().getId(), authenticatedUserId);

        anotacaoExistente.setTitulo(anotacaoAtualizada.getTitulo());
        anotacaoExistente.setConteudo(anotacaoAtualizada.getConteudo());
        
        return anotacaoRepository.save(anotacaoExistente);
    }

    @Transactional
    public Anotacao toggleFixar(Long id, Long authenticatedUserId) {
        Anotacao anotacao = anotacaoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Anotação não encontrada"));
        UserAccess.requireOwner(anotacao.getUser().getId(), authenticatedUserId);
        
        anotacao.setFixada(!anotacao.isFixada());
        return anotacaoRepository.save(anotacao);
    }

    @Transactional
    public void excluir(Long id, Long authenticatedUserId) {
        Anotacao anotacao = anotacaoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Anotação não encontrada"));
        UserAccess.requireOwner(anotacao.getUser().getId(), authenticatedUserId);
        anotacaoRepository.delete(anotacao);
    }
}