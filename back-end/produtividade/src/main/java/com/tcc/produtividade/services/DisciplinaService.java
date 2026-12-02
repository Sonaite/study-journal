package com.tcc.produtividade.services;

import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.DisciplinaRepository;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.security.UserAccess;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DisciplinaService {

    @Autowired
    private DisciplinaRepository disciplinaRepository;

    @Autowired
    private UserRepository userRepository;

    public Disciplina criarDisciplina(String nome, Long usuarioId) {
        // Evita duplicados para o mesmo usuário
        return disciplinaRepository.findByNomeAndUsuarioId(nome, usuarioId)
                .orElseGet(() -> {
                    User usuario = userRepository.findById(usuarioId)
                            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
                    Disciplina d = new Disciplina();
                    d.setNome(nome);
                    d.setUsuario(usuario);
                    try {
                        return disciplinaRepository.save(d);
                    } catch (DataIntegrityViolationException e) {
                        return disciplinaRepository.findByNomeAndUsuarioId(nome, usuarioId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                        "Você já possui uma disciplina com esse nome."));
                    }
                });
    }

    public List<Disciplina> listarPorUsuario(Long usuarioId) {
        return disciplinaRepository.findByUsuarioId(usuarioId);
    }

    public Disciplina editarDisciplina(Long id, String nome, Long authenticatedUserId) {
        Disciplina disciplina = disciplinaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Disciplina não encontrada"));
        UserAccess.requireOwner(disciplina.getUsuarioId(), authenticatedUserId);

        String nomeNormalizado = nome == null ? "" : nome.trim();
        if (nomeNormalizado.isEmpty()) {
            throw new IllegalArgumentException("O nome da disciplina não pode ficar vazio.");
        }

        disciplinaRepository.findByNomeAndUsuarioId(nomeNormalizado, disciplina.getUsuarioId())
                .filter(outra -> !outra.getId().equals(id))
                .ifPresent(outra -> {
                    throw new IllegalArgumentException("Você já possui uma disciplina com esse nome.");
                });

        disciplina.setNome(nomeNormalizado);
        try {
            return disciplinaRepository.save(disciplina);
        } catch (DataIntegrityViolationException e) {
            throw new IllegalArgumentException("Você já possui uma disciplina com esse nome.");
        }
    }

    public void excluirPorId(Long id, Long authenticatedUserId) {
        Disciplina disciplina = disciplinaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Disciplina não encontrada"));
        UserAccess.requireOwner(disciplina.getUsuarioId(), authenticatedUserId);
        disciplinaRepository.delete(disciplina);
    }
}
