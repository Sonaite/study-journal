package com.tcc.produtividade.repositories;

import com.tcc.produtividade.models.RegistroHabito;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface RegistroHabitoRepository extends JpaRepository<RegistroHabito, Long> {
    // Busca se já existe um registro daquele hábito naquela data específica (para evitar duplicados)
    Optional<RegistroHabito> findByHabitoIdAndData(Long habitoId, LocalDate data);
}