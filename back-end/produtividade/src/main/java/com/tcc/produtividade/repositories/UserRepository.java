package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository // Indica que esta interface gerencia operações de acesso ao banco de dados
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Query automática derivada do nome do método (Spring Data JPA monta o SELECT)
    // Busca um usuário a partir do e-mail digitado no formulário do front
    Optional<User> findByEmail(String email);
}