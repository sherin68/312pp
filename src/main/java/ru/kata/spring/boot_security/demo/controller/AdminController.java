package ru.kata.spring.boot_security.demo.controller;

import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.UserService;
import ru.kata.spring.boot_security.demo.dao.RoleDao;

import java.security.Principal;

@Controller
public class AdminController {

    private final UserService userService;
    private final RoleDao roleDao;

    public AdminController(UserService userService, RoleDao roleDao) {
        this.userService = userService;
        this.roleDao = roleDao;
    }

    @GetMapping("/admin")
    public String showAdminPage(Model model, Principal principal) {
        fillModel(model, principal);
        return "admin_page";
    }

    @GetMapping("/user")
    public String showUserPage(Model model, Principal principal) {
        User user = userService.findByEmail(principal.getName());
        model.addAttribute("user", user);
        return "user_page";
    }

    @PostMapping("/admin/save")
    public String saveUser(@ModelAttribute("newUser") @Valid User user,
                           BindingResult bindingResult,
                           Model model,
                           Principal principal) {
        if (bindingResult.hasErrors()) {
            fillModel(model, principal);
            model.addAttribute("newUser", user);
            return "admin_page";
        }
        userService.saveUser(user);
        return "redirect:/admin";
    }

    @PostMapping("/admin/update")
    public String updateUser(@ModelAttribute("user") @Valid User user,
                             BindingResult bindingResult,
                             Model model,
                             Principal principal) {
        if (bindingResult.hasErrors()) {
            fillModel(model, principal);
            model.addAttribute("userWithErrors", user);
            return "admin_page";
        }
        userService.update(user);
        return "redirect:/admin";
    }

    @PostMapping("/admin/delete")
    public String deleteUser(@RequestParam("id") Long id) {
        userService.delete(id);
        return "redirect:/admin";
    }

    private void fillModel(Model model, Principal principal) {
        User currentUser = userService.findByEmail(principal.getName());
        model.addAttribute("admin", currentUser);
        model.addAttribute("users", userService.listUsers());
        model.addAttribute("allRoles", roleDao.findAll());

        if (!model.containsAttribute("newUser")) {
            model.addAttribute("newUser", new User());
        }
    }
}