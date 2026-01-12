package ru.kata.spring.boot_security.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import ru.kata.spring.boot_security.demo.dao.RoleDao;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.HashSet;
import java.util.Set;

@SpringBootApplication
@EntityScan("ru.kata.spring.boot_security.demo.model")
@EnableJpaRepositories("ru.kata.spring.boot_security.demo.dao")
public class SpringBootSecurityDemoApplication {
	public static void main(String[] args) {
		SpringApplication.run(SpringBootSecurityDemoApplication.class, args);
	}

	@Bean
	public CommandLineRunner initData(UserService userService, RoleDao roleDao) {
		return args -> {
			Role adminRole = roleDao.findByName("ROLE_ADMIN");
			if (adminRole == null) {
				adminRole = new Role("ROLE_ADMIN");
				roleDao.save(adminRole);
			}

			Role userRole = roleDao.findByName("ROLE_USER");
			if (userRole == null) {
				userRole = new Role("ROLE_USER");
				roleDao.save(userRole);
			}

			if (userService.findByName("admin") == null) {
				User admin = new User();
				admin.setName("admin");
				admin.setPassword("admin");
				admin.setEmail("admin@mail.ru");

				Set<Role> adminRoles = new HashSet<>();
				adminRoles.add(adminRole);
				adminRoles.add(userRole);
				admin.setRoles(adminRoles);

				userService.saveUser(admin);
			}

			if (userService.findByName("user") == null) {
				User user = new User();
				user.setName("user");
				user.setPassword("user");
				user.setEmail("user@mail.ru");

				Set<Role> userRoles = new HashSet<>();
				userRoles.add(userRole);
				user.setRoles(userRoles);

				userService.saveUser(user);
			}

			System.out.println(">>> Проверка данных завершена!");
		};
	}

}


