package com.tcc.produtividade.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder; // 🌟 Importado
import org.springframework.security.crypto.password.PasswordEncoder; // 🌟 Importado
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // 🌟 BEAN ADICIONADO AQUI PARA COMPATIBILIDADE COM O REFRESH DO SERVICE
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource())) // Permite o React conectar
            .csrf(csrf -> csrf.disable()) // Desabilita o CSRF para permitir POST
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/autenticacao/**").permitAll() // Libera as rotas de cadastro/login
                .anyRequest().authenticated()
            );
        
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        // Libera as portas padrão que o React costuma usar (3000 ou 5178)
        configuration.setAllowedOrigins(List.of("http://localhost:3000", "http://localhost:5178")); 
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}