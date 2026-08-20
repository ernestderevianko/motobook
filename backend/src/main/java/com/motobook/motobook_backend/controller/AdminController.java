package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.*;
import com.motobook.motobook_backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public AdminStatsDto stats() {
        return adminService.getStats();
    }

    @GetMapping("/service-centers")
    public List<ServiceCenterAdminDto> pendingServiceCenters() {
        return adminService.getPendingServiceCenters();
    }

    @PatchMapping("/service-centers/{id}/approve")
    public ServiceCenterAdminDto approve(@PathVariable Long id) {
        return adminService.approveServiceCenter(id);
    }

    @PatchMapping("/service-centers/{id}/reject")
    public ServiceCenterAdminDto reject(@PathVariable Long id) {
        return adminService.rejectServiceCenter(id);
    }

    @GetMapping("/users")
    public List<UserAdminDto> users(@RequestParam(required = false) String role) {
        return adminService.getUsers(role);
    }

    @PatchMapping("/users/{id}/block")
    public UserAdminDto block(@PathVariable Long id) {
        return adminService.blockUser(id);
    }

    @PatchMapping("/users/{id}/unblock")
    public UserAdminDto unblock(@PathVariable Long id) {
        return adminService.unblockUser(id);
    }
    @PutMapping("/service-centers/{id}")
    public ServiceCenterAdminDto updateServiceCenter(@PathVariable Long id, @RequestBody ServiceCenterUpdateRequest req) {
        return adminService.updateServiceCenter(id, req);
    }
}