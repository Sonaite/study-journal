package com.tcc.produtividade.services;

import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.MetaRepository;
import com.tcc.produtividade.repositories.UserRepository;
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

    // Método para criar uma nova meta vinculada a um usuário
    public Meta criarMeta(String nome, Long usuarioId) {
        // Busca o usuário no banco de dados. Se não achar, lança um erro.
        User usuario = userRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado!"));

        // Cria o objeto Meta passando o nome, a data atual de início e o usuário encontrado
        Meta novaMeta = new Meta(nome, usuario);
        
        // Salva e retorna a meta inserida no banco
        return metaRepository.save(novaMeta);
    }

    // Método para listar todas as metas de um usuário específico
    public List<Meta> listarMetasPorUsuario(Long usuarioId) {
        return metaRepository.findByUsuarioId(usuarioId);
    }

    // Método para EDITAR a meta completa (quando o usuário muda nome, prazo, unidade, ou atualiza o progresso)
public Meta editarMeta(Long id, Meta dadosAtualizados) {
    Meta metaExistente = metaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Meta não encontrada!"));

    // Atualiza todos os campos com os dados novos vindos do front
    metaExistente.setNome(dadosAtualizados.getNome());
    metaExistente.setJaRealizado(dadosAtualizados.getJaRealizado());
    metaExistente.setMetaTotal(dadosAtualizados.getMetaTotal());
    metaExistente.setUnidade(dadosAtualizados.getUnidade());
    metaExistente.setPrazoFinal(dadosAtualizados.getPrazoFinal());
    
    // Regra de negócio simples: se o realizado alcançou ou passou a meta, marca como concluída automaticamente
    if (metaExistente.getJaRealizado() >= metaExistente.getMetaTotal()) {
        metaExistente.setConcluida(true);
    } else {
        metaExistente.setConcluida(false);
    }

    return metaRepository.save(metaExistente);
}

// Método para EXCLUIR uma meta
public void excluirMeta(Long id) {
    Meta meta = metaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Meta não encontrada!"));
    metaRepository.delete(meta);
}
}
