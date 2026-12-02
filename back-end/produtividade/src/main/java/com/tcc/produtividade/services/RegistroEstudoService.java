package com.tcc.produtividade.services;

import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.repositories.DisciplinaRepository;
import com.tcc.produtividade.repositories.RegistroEstudoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.security.UserAccess;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Set;

@Service
public class RegistroEstudoService {

    private static final Set<String> DIFICULDADES_VALIDAS =
            Set.of("Fácil", "Normal", "Difícil");

    public static void validarDificuldade(String dificuldade) {
        if (dificuldade != null && !DIFICULDADES_VALIDAS.contains(dificuldade)) {
            throw new IllegalArgumentException(
                    "Dificuldade inválida. Use: Fácil, Normal ou Difícil.");
        }
    }

    @Autowired
    private RegistroEstudoRepository registroRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DisciplinaRepository disciplinaRepository;

    public RegistroEstudo criarRegistro(RegistroEstudo registro, Long disciplinaId, Long authenticatedUserId) {
        validarDificuldade(registro.getDificuldade());

        User usuario = userRepository.findById(authenticatedUserId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        Disciplina disciplina = disciplinaRepository.findById(disciplinaId)
                .orElseThrow(() -> new RuntimeException("Disciplina não encontrada com o ID: " + disciplinaId));
        UserAccess.requireOwner(disciplina.getUsuarioId(), authenticatedUserId);

        registro.setDisciplina(disciplina);
        registro.setUsuario(usuario);
        return registroRepository.save(registro);
    }

    public List<RegistroEstudo> listarPorUsuario(Long usuarioId) {
        return registroRepository.findByUsuarioId(usuarioId);
    }

    public void excluirPorId(Long id, Long authenticatedUserId) {
        RegistroEstudo registro = registroRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Registro de estudo não encontrado"));
        UserAccess.requireOwner(registro.getUsuarioId(), authenticatedUserId);
        registroRepository.delete(registro);
    }
}