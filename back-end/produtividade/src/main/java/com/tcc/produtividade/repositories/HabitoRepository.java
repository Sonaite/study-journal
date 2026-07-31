package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.Habito;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HabitoRepository extends JpaRepository<Habito, Long> {
    // Busca todos os hábitos que pertencem a um usuário específico pelo ID dele
    List<Habito> findByUsuarioId(Long usuarioId);
}
