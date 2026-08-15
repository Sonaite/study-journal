package com.tcc.produtividade.services;

import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.RegistroEstudoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RegistroEstudoService {

    @Autowired
    private RegistroEstudoRepository registroRepository;

    @Autowired
    private UserRepository userRepository;

    public RegistroEstudo criarRegistro(RegistroEstudo registro, Long usuarioId) {
        User usuario = userRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        registro.setUsuario(usuario);
        
        return registroRepository.save(registro);
    }

    public List<RegistroEstudo> listarPorUsuario(Long usuarioId) {
        return registroRepository.findByUsuarioId(usuarioId);
    }

    public void excluirPorId(Long id) {
        registroRepository.deleteById(id);
    }
}