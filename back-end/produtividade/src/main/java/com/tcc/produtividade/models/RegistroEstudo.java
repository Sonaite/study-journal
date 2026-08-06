package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "registros_estudo")
public class RegistroEstudo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String disciplina;

    @Column(nullable = false)
    private LocalDate data;

    @Column(name = "tempo_estudado", nullable = false)
    private Double tempoEstudado; // Salva as horas em formato decimal (ex: 1.5)

    private String dificuldade;

    @Column(name = "duracao_real")
    private String duracaoReal; // Salva o tempo formatado (ex: 01:30:00)

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = false)
    @JsonIgnore
    private User usuario;

    public Long getUsuarioId() {
        return usuario != null ? usuario.getId() : null;
    }
}