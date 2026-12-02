package com.tcc.produtividade.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.DisciplinaRepository;
import com.tcc.produtividade.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.AccessDeniedException;

@ExtendWith(MockitoExtension.class)
class DisciplinaServiceTest {

    @Mock
    private DisciplinaRepository disciplinaRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private DisciplinaService disciplinaService;

    @Test
    void updatesDisciplineNameAndPreservesOwner() {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina disciplina = new Disciplina();
        disciplina.setNome("Matemática");
        disciplina.setUsuario(usuario);
        disciplina.setId(4L);
        when(disciplinaRepository.findById(4L)).thenReturn(Optional.of(disciplina));
        when(disciplinaRepository.findByNomeAndUsuarioId("Física", 7L)).thenReturn(Optional.empty());
        when(disciplinaRepository.save(disciplina)).thenReturn(disciplina);

        Disciplina atualizada = disciplinaService.editarDisciplina(4L, " Física ", 7L);

        assertEquals("Física", atualizada.getNome());
        assertEquals(7L, atualizada.getUsuarioId());
        assertSame(usuario, atualizada.getUsuario());
        verify(disciplinaRepository).save(disciplina);
    }

    @Test
    void rejectsEditingAnotherUsersDiscipline() {
        User usuario = new User();
        usuario.setId(8L);
        Disciplina disciplina = new Disciplina();
        disciplina.setUsuario(usuario);
        disciplina.setId(4L);
        when(disciplinaRepository.findById(4L)).thenReturn(Optional.of(disciplina));

        assertThrows(AccessDeniedException.class,
                () -> disciplinaService.editarDisciplina(4L, "Física", 7L));

        verify(disciplinaRepository, never()).save(disciplina);
    }

    @Test
    void createsDisciplineForUserAndReturnsExistingDuplicate() {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina existente = new Disciplina();
        existente.setId(4L);
        existente.setNome("Física");
        existente.setUsuario(usuario);

        when(disciplinaRepository.findByNomeAndUsuarioId("Física", 7L))
                .thenReturn(Optional.empty(), Optional.of(existente));
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(disciplinaRepository.save(any(Disciplina.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Disciplina criada = disciplinaService.criarDisciplina("Física", 7L);
        Disciplina duplicada = disciplinaService.criarDisciplina("Física", 7L);

        assertEquals("Física", criada.getNome());
        assertEquals(7L, criada.getUsuarioId());
        assertSame(existente, duplicada);
        verify(disciplinaRepository).save(any(Disciplina.class));
        verify(userRepository).findById(7L);
    }

    @Test
    void handlesUniqueConstraintConflictWhenCreatingDiscipline() {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina existente = new Disciplina();
        existente.setId(4L);
        existente.setNome("Física");
        existente.setUsuario(usuario);

        when(disciplinaRepository.findByNomeAndUsuarioId("Física", 7L))
                .thenReturn(Optional.empty(), Optional.of(existente));
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(disciplinaRepository.save(any(Disciplina.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate"));

        Disciplina resultado = disciplinaService.criarDisciplina("Física", 7L);

        assertSame(existente, resultado);
    }

    @Test
    void convertsUniqueConstraintConflictOnDisciplineEdit() {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina disciplina = new Disciplina();
        disciplina.setId(4L);
        disciplina.setNome("Matemática");
        disciplina.setUsuario(usuario);

        when(disciplinaRepository.findById(4L)).thenReturn(Optional.of(disciplina));
        when(disciplinaRepository.findByNomeAndUsuarioId("Física", 7L))
                .thenReturn(Optional.empty());
        when(disciplinaRepository.save(disciplina))
                .thenThrow(new DataIntegrityViolationException("duplicate"));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> disciplinaService.editarDisciplina(4L, "Física", 7L));

        assertEquals("Você já possui uma disciplina com esse nome.", exception.getMessage());
    }

    @Test
    void rejectsDisciplineCreationWhenUserDoesNotExist() {
        when(disciplinaRepository.findByNomeAndUsuarioId("Física", 99L))
                .thenReturn(Optional.empty());
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> disciplinaService.criarDisciplina("Física", 99L));

        assertEquals("Usuário não encontrado", exception.getMessage());
        verify(disciplinaRepository, never()).save(any(Disciplina.class));
    }

    @Test
    void listsDisciplinesForRequestedUser() {
        Disciplina disciplina = new Disciplina();
        disciplina.setNome("Matemática");
        when(disciplinaRepository.findByUsuarioId(7L)).thenReturn(List.of(disciplina));

        List<Disciplina> resultado = disciplinaService.listarPorUsuario(7L);

        assertEquals(List.of(disciplina), resultado);
        verify(disciplinaRepository).findByUsuarioId(7L);
    }

    @Test
    void rejectsBlankOrDuplicateDisciplineName() {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina disciplina = new Disciplina();
        disciplina.setId(4L);
        disciplina.setNome("Matemática");
        disciplina.setUsuario(usuario);
        when(disciplinaRepository.findById(4L)).thenReturn(Optional.of(disciplina));

        IllegalArgumentException blankName = assertThrows(IllegalArgumentException.class,
                () -> disciplinaService.editarDisciplina(4L, "   ", 7L));
        assertEquals("O nome da disciplina não pode ficar vazio.", blankName.getMessage());

        Disciplina outra = new Disciplina();
        outra.setId(5L);
        outra.setNome("Física");
        when(disciplinaRepository.findByNomeAndUsuarioId("Física", 7L))
                .thenReturn(Optional.of(outra));

        IllegalArgumentException duplicateName = assertThrows(IllegalArgumentException.class,
                () -> disciplinaService.editarDisciplina(4L, " Física ", 7L));
        assertEquals("Você já possui uma disciplina com esse nome.", duplicateName.getMessage());
        verify(disciplinaRepository, never()).save(disciplina);
    }

    @Test
    void rejectsEditingMissingDiscipline() {
        when(disciplinaRepository.findById(404L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> disciplinaService.editarDisciplina(404L, "Física", 7L));

        assertEquals("Disciplina não encontrada", exception.getMessage());
        verify(disciplinaRepository, never()).save(any(Disciplina.class));
    }

    @Test
    void deletesOwnDisciplineAndRejectsAnotherUsersDiscipline() {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina propria = new Disciplina();
        propria.setId(4L);
        propria.setNome("Matemática");
        propria.setUsuario(usuario);
        when(disciplinaRepository.findById(4L)).thenReturn(Optional.of(propria));

        disciplinaService.excluirPorId(4L, 7L);
        verify(disciplinaRepository).delete(propria);

        User outroUsuario = new User();
        outroUsuario.setId(8L);
        Disciplina alheia = new Disciplina();
        alheia.setId(5L);
        alheia.setNome("Física");
        alheia.setUsuario(outroUsuario);
        when(disciplinaRepository.findById(5L)).thenReturn(Optional.of(alheia));

        assertThrows(AccessDeniedException.class,
                () -> disciplinaService.excluirPorId(5L, 7L));

        verify(disciplinaRepository, never()).delete(alheia);
    }
}
