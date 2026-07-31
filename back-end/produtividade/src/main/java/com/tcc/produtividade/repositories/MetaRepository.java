package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.Meta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MetaRepository extends JpaRepository<Meta, Long> {
    // Busca todas as metas que pertencem a um usuário específico pelo ID dele
    List<Meta> findByUsuarioId(Long usuarioId);
}