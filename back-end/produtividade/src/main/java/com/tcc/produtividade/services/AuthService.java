package com.tcc.produtividade.services;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service 
public class AuthService {

    @Autowired 
    private UserRepository userRepository;

    @Autowired // 🌟 Injeta o codificador que configuramos no SecurityConfig
    private PasswordEncoder passwordEncoder;

    // Método para tratar o cadastro de novas contas
    public User cadastrarUsuario(User usuario) {
        if (usuario.getSenha() == null || usuario.getSenha().length() < 4) {
            throw new RuntimeException("A senha deve ter pelo menos 4 caracteres.");
        }

        if (userRepository.findByEmail(usuario.getEmail()).isPresent()) {
            throw new RuntimeException("Erro: Este e-mail já está cadastrado no sistema!");
        }

        usuario.setId(null);
        usuario.setOnboardingComplete(false);
        usuario.setAnotacoes(null);
        usuario.setDisciplinas(null);
        usuario.setHabitos(null);
        usuario.setMetas(null);
        usuario.setRegistrosEstudo(null);
        
        // 🌟 CRIPTOGRAFIA AQUI: Transforma a senha em texto limpo para BCrypt
        String senhaCriptografada = passwordEncoder.encode(usuario.getSenha());
        usuario.setSenha(senhaCriptografada);
        
        return userRepository.saveAndFlush(usuario);
    }

    public Optional<User> BuscarPorId(Long id) {
        return userRepository.findById(id);
    }

    public User AtualizarUsuario(User usuario) {
        return userRepository.saveAndFlush(usuario);
    }
}