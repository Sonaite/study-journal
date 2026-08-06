package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.RegistroEstudo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RegistroEstudoRepository extends JpaRepository<RegistroEstudo, Long> {
    
    @Query("SELECT r FROM RegistroEstudo r WHERE r.usuario.id = :usuarioId ORDER BY r.data DESC")
    List<RegistroEstudo> findByUsuarioId(@Param("usuarioId") Long usuarioId);
}