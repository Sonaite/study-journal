package com.tcc.produtividade.services;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // Usado para a troca de senha

    // 1. Atualizar Perfil
    public User atualizarPerfil(Long id, Map<String, Object> payload) {
        User usuario = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (payload.containsKey("nome")) usuario.setNome((String) payload.get("nome"));
        if (payload.containsKey("curso")) usuario.setCurso((String) payload.get("curso"));
        
        // Se você adicionou metaHoras no banco, coloque aqui também!
        
        return userRepository.save(usuario);
    }

    // 2. Alterar Senha
    public void alterarSenha(Long id, String senhaAtual, String novaSenha) {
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
    public void excluirConta(Long id) {
        // Como o Hibernate faz cascata (se configurado), apagar o usuário
        // apagará também os registros, metas e hábitos atrelados a ele.
        userRepository.deleteById(id);
    }
}