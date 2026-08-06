package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.Disciplina;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DisciplinaRepository extends JpaRepository<Disciplina, Long> {

    @Query("SELECT d FROM Disciplina d WHERE d.usuario.id = :usuarioId ORDER BY d.id DESC")
    List<Disciplina> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    // 🌟 CORREÇÃO: Usar usuario.id em vez de usuarioId
    @Query("SELECT d FROM Disciplina d WHERE d.nome = :nome AND d.usuario.id = :usuarioId")
    Optional<Disciplina> findByNomeAndUsuarioId(@Param("nome") String nome, @Param("usuarioId") Long usuarioId);
}