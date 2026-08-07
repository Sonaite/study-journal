package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.Anotacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AnotacaoRepository extends JpaRepository<Anotacao, Long> {

    // 🌟 Consulta explícita no banco
    @Query("SELECT a FROM Anotacao a WHERE a.user.id = :userId ORDER BY a.dataAtualizacao DESC")
    List<Anotacao> findByUserIdOrderByDataAtualizacaoDesc(@Param("userId") Long userId);
}