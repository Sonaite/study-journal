package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List; // 🌟 IMPORTADO

@Getter
@Setter
@Entity
@Table(
    name = "disciplinas",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_disciplina_usuario_nome",
        columnNames = {"usuario_id", "nome"}
    )
)
public class Disciplina {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = false)
    @JsonIgnore
    private User usuario;

    // 🌟 ADICIONADO: Mapeia os registros de estudo vinculados a esta disciplina
    @OneToMany(mappedBy = "disciplina", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<RegistroEstudo> registrosEstudo;

    public Long getUsuarioId() {
        return usuario != null ? usuario.getId() : null;
    }
}