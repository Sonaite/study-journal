package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.Meta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MetaRepository extends JpaRepository<Meta, Long> {
    
    // 🌟 CORRIGIDO: Agora usamos 'm.usuario.id' para o JPQL navegar pelo objeto corretamente
    @Query("SELECT m FROM Meta m WHERE m.usuario.id = :usuarioId")
    List<Meta> findByUsuarioId(@Param("usuarioId") Long usuarioId);
}