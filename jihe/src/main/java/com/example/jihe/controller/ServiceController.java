package com.example.jihe.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/service")
public class ServiceController {
    @Autowired
    private ServiceService serviceService;

    @PostMapping("/search")
    public Result<List<Service>> searchServices(@RequestBody Map<String, Object> params) {
        String keyword = (String) params.get("keyword");
        Integer serviceType = params.get("serviceType") != null ? Integer.valueOf(params.get("serviceType").toString()) : null;
        Integer serviceCategory = params.get("serviceCategory") != null ? Integer.valueOf(params.get("serviceCategory").toString()) : null;
        
        List<Service> services = serviceService.searchServices(keyword, serviceType, serviceCategory);
        return Result.success(services);
    }

    // ... existing code ...
} 