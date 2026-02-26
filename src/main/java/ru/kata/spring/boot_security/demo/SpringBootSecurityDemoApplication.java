package ru.kata.spring.boot_security.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import ru.kata.spring.boot_security.demo.repositories.RoleRepository;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.HashSet;
import java.util.Set;

@SpringBootApplication
@EntityScan("ru.kata.spring.boot_security.demo.model")
@EnableJpaRepositories("ru.kata.spring.boot_security.demo.repositories")
public class SpringBootSecurityDemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(SpringBootSecurityDemoApplication.class, args);
    }


    @Bean
    public CommandLineRunner initData(UserService userService, RoleRepository roleRepository) {
        return args -> {
            Role adminRole = roleRepository.findByName("ROLE_ADMIN");
            if (adminRole == null) {
                adminRole = new Role("ROLE_ADMIN");
                roleRepository.save(adminRole);
            }

            Role userRole = roleRepository.findByName("ROLE_USER");
            if (userRole == null) {
                userRole = new Role("ROLE_USER");
                roleRepository.save(userRole);
            }

            if (userService.findByEmail("admin@mail.ru") == null) {
                User admin = new User();
                admin.setName("admin");
                admin.setLastName("Adminov");
                admin.setAge(30);
                admin.setEmail("admin@mail.ru");
                admin.setPassword("admin");

                Set<Role> adminRoles = new HashSet<>();
                adminRoles.add(adminRole);
                adminRoles.add(userRole);
                admin.setRoles(adminRoles);

                userService.saveUser(admin);
                System.out.println(">>> Admin created: admin@mail.ru / admin");
            }

            if (userService.findByEmail("user@mail.ru") == null) {
                User user = new User();
                user.setName("user");
                user.setLastName("Userov");
                user.setAge(25);
                user.setEmail("user@mail.ru");
                user.setPassword("user");

                Set<Role> userRoles = new HashSet<>();
                userRoles.add(userRole);
                user.setRoles(userRoles);

                userService.saveUser(user);
                System.out.println(">>> User created: user@mail.ru / user");
            }

            System.out.println(">>> Data initialization finished!");
        };
    }

}


