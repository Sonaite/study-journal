package com.tcc.produtividade.services;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.security.UserAccess;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // Usado para a troca de senha

    // 1. Atualizar Perfil
    public User atualizarPerfil(Long id, Long authenticatedUserId, Map<String, Object> payload) {
        UserAccess.requireOwner(id, authenticatedUserId);
        User usuario = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (payload.containsKey("nome")) usuario.setNome((String) payload.get("nome"));
        if (payload.containsKey("email")) usuario.setEmail((String) payload.get("email"));
        if (payload.containsKey("curso")) usuario.setCurso((String) payload.get("curso"));

        if (payload.containsKey("objetivo")) {
        usuario.setObjetivo((String) payload.get("objetivo"));
    }
        
        return userRepository.save(usuario);
    }

    // 2. Alterar Senha
    public void alterarSenha(Long id, Long authenticatedUserId, String senhaAtual, String novaSenha) {
        UserAccess.requireOwner(id, authenticatedUserId);
        if (novaSenha == null || novaSenha.length() < 4) {
            throw new RuntimeException("A senha deve ter pelo menos 4 caracteres.");
        }

        User usuario = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        // Verifica se a senha atual digitada bate com a que está no banco
        if (!passwordEncoder.matches(senhaAtual, usuario.getSenha())) {
            throw new RuntimeException("A senha atual está incorreta.");
        }

        // Criptografa a nova senha e salva
        usuario.setSenha(passwordEncoder.encode(novaSenha));
        userRepository.save(usuario);
    }

    // 3. Excluir Conta
    @Transactional
    public void excluirConta(Long id, Long authenticatedUserId) {
        UserAccess.requireOwner(id, authenticatedUserId);
        User usuario = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        // Deleta o usuário e executa o cascade para limpar todos os dados vinculados
        userRepository.delete(usuario);
    }
}