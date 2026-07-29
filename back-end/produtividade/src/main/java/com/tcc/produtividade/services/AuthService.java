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
        if (userRepository.findByEmail(usuario.getEmail()).isPresent()) {
            throw new RuntimeException("Erro: Este e-mail já está cadastrado no sistema!");
        }
        
        // 🌟 CRIPTOGRAFIA AQUI: Transforma a senha em texto limpo para BCrypt
        String senhaCriptografada = passwordEncoder.encode(usuario.getSenha());
        usuario.setSenha(senhaCriptografada);
        
        return userRepository.saveAndFlush(usuario);
    }

    // Método para tratar a autenticação de login
    public User autenticarUsuario(String email, String senha) {
        Optional<User> usuarioOpt = userRepository.findByEmail(email);

        // 🌟 COMPARAÇÃO SEGURA: O passwordEncoder.matches confere a senha digitada com a criptografada
        if (usuarioOpt.isEmpty() || !passwordEncoder.matches(senha, usuarioOpt.get().getSenha())) {
            throw new RuntimeException("Erro: E-mail ou senha incorretos!");
        }

        return usuarioOpt.get();
    }

    public Optional<User> BuscarPorId(Long id) {
        return userRepository.findById(id);
    }

    public User AtualizarUsuario(User usuario) {
        return userRepository.saveAndFlush(usuario);
    }
}