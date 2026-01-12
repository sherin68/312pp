package ru.kata.spring.boot_security.demo.dao;

import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;

public interface UserDao {
    List<User> listUsers();

    void add(User user);

    void saveUser(User user);

    void delete(Long id);

    void update(User user);

    User getUserById(Long id);

    User findByName(String name);

    User findByEmail(String email);
}
