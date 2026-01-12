package com.project.exam.mapper;

import com.project.exam.entity.Paper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;

/**
* @author Cheng Haonan
* @description 针对表【paper(试卷表)】的数据库操作Mapper
* @Entity com.exam.entity.Paper
*/
@Mapper
public interface PaperMapper extends BaseMapper<Paper> {

} 