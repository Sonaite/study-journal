package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore; // 🌟 IMPORTADO
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(
    name = "registro_habitos",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_registro_habito_data",
        columnNames = {"habito_id", "data"}
    )
)
public class RegistroHabito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate data; 

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "habito_id", nullable = false) 
    @JsonIgnore // 🌟 EVITA LOOP INFINITO: O Java não vai travar ao gerar o JSON
    private Habito habito;

    public RegistroHabito() {
    }

    public RegistroHabito(LocalDate data, Habito habito) {
        this.data = data;
        this.habito = habito;
    }
}