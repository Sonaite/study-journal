package com.tcc.produtividade.services;

import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.MetaRepository;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.security.UserAccess;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class MetaService {

    @Autowired
    private MetaRepository metaRepository;

    @Autowired
    private UserRepository userRepository;

    // Busca o usuário real no banco antes de criar a meta
    public Meta criarMeta(String nome, int jaRealizado, int metaTotal, String unidade, LocalDate prazoFinal, Long usuarioId) {
        User usuario = userRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado com o ID: " + usuarioId));

        Meta novaMeta = new Meta(nome, jaRealizado, metaTotal, unidade, prazoFinal, usuario);
        return metaRepository.save(novaMeta);
    }

    public List<Meta> listarMetasPorUsuario(Long usuarioId) {
        return metaRepository.findByUsuarioId(usuarioId);
    }

    public Meta editarMeta(Long id, Meta dadosAtualizados, Long authenticatedUserId) {
        Meta metaExistente = metaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meta não encontrada!"));
        UserAccess.requireOwner(metaExistente.getUsuarioId(), authenticatedUserId);

        metaExistente.setNome(dadosAtualizados.getNome());
        metaExistente.setDescricao(dadosAtualizados.getNome());
        metaExistente.setJaRealizado(dadosAtualizados.getJaRealizado());
        metaExistente.setMetaTotal(dadosAtualizados.getMetaTotal());
        metaExistente.setUnidade(dadosAtualizados.getUnidade());
        metaExistente.setPrazoFinal(dadosAtualizados.getPrazoFinal());

        boolean concluida = metaExistente.getJaRealizado() >= metaExistente.getMetaTotal();
        if (concluida && !metaExistente.isConcluida()) {
            metaExistente.setDataFim(LocalDate.now());
        } else if (!concluida) {
            metaExistente.setDataFim(null);
        }
        metaExistente.setConcluida(concluida);

        return metaRepository.save(metaExistente);
    }

    public void excluirMeta(Long id, Long authenticatedUserId) {
        Meta meta = metaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meta não encontrada!"));
        UserAccess.requireOwner(meta.getUsuarioId(), authenticatedUserId);
        metaRepository.delete(meta);
    }
}