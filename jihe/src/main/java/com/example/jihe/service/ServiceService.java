package com.example.jihe.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Collections;
import java.util.List;

@Service
public class ServiceService {
    @Autowired
    private ServiceMapper serviceMapper;

    public List<Service> searchServices(String keyword, Integer serviceType, Integer serviceCategory) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return Collections.emptyList();
        }

        // 构建查询条件
        QueryWrapper<Service> queryWrapper = new QueryWrapper<>();
        queryWrapper.like("title", keyword)
                   .or()
                   .like("description", keyword);

        // 添加服务类型过滤
        if (serviceType != null) {
            queryWrapper.eq("service_type", serviceType);
        }

        // 添加服务类别过滤
        if (serviceCategory != null) {
            queryWrapper.eq("service_category", serviceCategory);
        }

        // 只返回已审核通过的服务
        queryWrapper.eq("status", 1);

        return serviceMapper.selectList(queryWrapper);
    }

    // ... existing code ...
} 