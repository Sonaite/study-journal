package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "habitos") 
public class Habito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) 
    private Long id;

    @Column(nullable = false) 
    private String nome;

    @Column(nullable = false, length = 20) 
    private String frequencia;

    // Relacionamento real com o Usuário
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false, insertable = false, updatable = false) 
    @JsonIgnore // Ignora o objeto User completo para não inflar o JSON
    private User usuario;

    // 🌟 PROPRIEDADE AUXILIAR: Permite mapear diretamente o ID que vem do Front-end
    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    // Mapeamento dos registros filhos (Traz tudo na hora e deleta em cascata)
    @OneToMany(mappedBy = "habito", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    private List<RegistroHabito> registros;

    public Habito() {
    }

    public Habito(String nome, String frequencia, Long usuarioId) {
        this.nome = nome;
        this.frequencia = frequencia;
        this.usuarioId = usuarioId;
    }
}