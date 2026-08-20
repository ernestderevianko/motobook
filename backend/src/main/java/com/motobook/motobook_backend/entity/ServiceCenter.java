package com.motobook.motobook_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "service_centers")
@Getter
@Setter
@NoArgsConstructor
public class ServiceCenter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String address;

    @Column(name = "working_hours_start")
    private String workingHoursStart;

    @Column(name = "working_hours_end")
    private String workingHoursEnd;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ServiceCenterStatus status = ServiceCenterStatus.PENDING;

    // Зв'язок з власником (партнером) – User з роллю PARTNER
    @ManyToOne
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // Список послуг, які надає цей сервісний центр
    @OneToMany(mappedBy = "serviceCenter", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Service> services = new ArrayList<>();

    // Зручний метод для додавання послуги
    public void addService(Service service) {
        services.add(service);
        service.setServiceCenter(this);
    }

    public void removeService(Service service) {
        services.remove(service);
        service.setServiceCenter(null);
    }
}