---
title: MySQL
published: 2026-11-26
description: MySQL 基础
image: ''
tags: []
category: '技术学习'
draft: false
lang: ''
slug: mysql-basic
---
## 存储过程
创建存储过程，根据输入部门编号，查询指定部门下的员工信息
​DELIMITER &&
CREATE PROCEDURE pro_get_emp(IN p_dept_id INT)
BEGIN 
     SELECT id, name, job, salary
     FROM emp
     WHERE dept_id = p_dept_id;
END&&
DELIMITER;

- DELIMITER &&
把结束符号改为&&

- CREATE PROCEDURE pro_get_emp(IN p_dept_id INT)
创建存储过程，参数为p_dept_id，返回该部门下的员工信息

- BEGIN 
开始存储过程

- SELECT id, name, job, salary
查询员工信息

- FROM emp
从emp表中查询

- WHERE dept_id = p_dept_id
查询该部门下的员工信息

- END&&
结束存储过程

- DELIMITER;
把结束符号改为分号




创建存储过程，根据输入部门编号，用OUT参数返回该部门人数
​DELIMITER &&
CREATE PROCEDURE pro_emp_count(
    IN id2 INT,
    OUT count INT
)
BEGIN
   SELECT COUNT(*) INTO count
   FROM emp
   WHERE dept_id = id2;
END&&
DELIMITER;



 
创建存储函数，根据输入姓名返回工资
DELIMITER &&
CREATE FUNCTION func_emp_sal(name2 VARCHAR(50))
RETURNS DECIMAL(10,2)
READS SQL DATA
BEGIN 
    SELECT salary INTO emp_salary
    FROM emp
    WHERE name = name2;
    RETURN emp_salary;
END&&
DELIMITER;

- RETURNS DECIMAL(10, 2)
声明返回值为保留两位小数的数值。

- DECLARE
声明变量

- DECIMAL(10,2)
最多存 10 位数字，其中小数占 2 位，即整数最多 8 位

- DEFAULT NULL	
初始值为空，表示暂时没有工资数据

- READS SQL DATA
针对函数的特殊声明，表示该函数只会读取数据不会修改数据库中的数据




创建一个名为 `func_annual_sal` 的存储函数，根据输入的员工姓名，返回该员工的年薪（工资 × 12）。如果工资为空，返回0。
DELIMITER &&
CREATE FUNCTION func_annual_sal(name2 VARCHAR(50))
RETURNS DECIMAL(12,2)
READS SQL DATA
BEGIN
    DECLARE emp_salary DECIMAL(10,2);
    SELECT salary INTO emp_salary
    FROM emp
    WHERE name = name2；
    RETURN IFNULL(emp_salary, 0) * 12;
END&&
DELIMITER ;

- IFNULL的用法
IFNULL() 函数用于返回第一个非 NULL 值。如果参数是NULL返回第二个数，如果参数都是 NULL，则返回 NULL。




tips：IF语句的用法
IF ... THEN ...；
ELSEIF ... THEN ...；
ELSE ...；
END IF;




创建一个名为 `proc_calc_sum` 的存储过程，使用LOOP循环计算1到100的累加和，并输出结果。
DELIMITER &&
CREATE PROCEDURE proc_calc_sum()
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE total INT DEFAULT 0;
    sum_loop: LOOP
        SET total = total + i;
        SET i = i + 1;
        IF i > 100 THEN
            LEAVE sum_loop;
        END IF;
    END LOOP sum_loop;
    SELECT total AS 累加和;
END&&
DELIMITER ;

- sum_loop: LOOP
开启一个名为sum_loop的循环




在员工表 `emp` 上创建一个名为 `trig_emp_delete` 的触发器，当删除员工记录时，自动将被删除的员工信息插入到备份表 `emp_del` 中（假设 `emp_del` 表已存在，结构与 `emp` 相同）。
DELIMITER &&
CREATE TRIGGER trig_emp_delete
AFTER DELETE ON emp
FOR EACH ROW
BEGIN
    INSERT INTO emp_del (id, name, job, salary, dept_id)
    VALUES (OLD.id, OLD.name, OLD.job, OLD.salary, OLD.dept_id);
END&&
DELIMITER ;

- AFTER DELETE ON emp：删除员工后执行。

- FOR EACH ROW：每删除一行，就执行一次。

- OLD.字段名：获取被删除员工原来的数据，插入备份表。




在员工表 `emp` 上创建一个名为 `trig_salary_update` 的触发器，当更新员工工资时，自动记录工资变更日志到 `emp_salary_log` 表（包含员工编号、姓名、旧工资、新工资、变更时间）。
DELIMITER &&
CREATE TRIGGER trig_salary_update
AFTER UPDATE ON emp
FOR EACH ROW
BEGIN
    IF NOT (OLD.salary <=> NEW.salary) THEN
        INSERT INTO emp_salary_log
            (emp_id, name, old_salary, new_salary, change_time)
        VALUES
            (OLD.id, NEW.name, OLD.salary, NEW.salary, NOW());
    END IF;
END&&
DELIMITER ;

- OLD.salary：修改前的工资。

- NEW.salary：修改后的工资。

- NOW()：当前时间。

- NOT (OLD.salary <=> NEW.salary)：判断工资是否发生变化，也能处理工资为 NULL 的情况。




创建一个名为 `proc_emp_cursor` 的存储过程，使用游标遍历员工表，将工资大于3000的员工编号和姓名输出。
DELIMITER &&

CREATE PROCEDURE proc_emp_cursor()
BEGIN
    DECLARE emp_id INT;
    DECLARE emp_name VARCHAR(50);
    DECLARE emp_salary DECIMAL(10,2);
    DECLARE done INT DEFAULT 0;

    DECLARE cur CURSOR FOR
        SELECT id, name, salary FROM emp;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET done = 1;

    OPEN cur;

    read_loop: LOOP
        FETCH cur INTO emp_id, emp_name, emp_salary;

        IF done = 1 THEN
            LEAVE read_loop;
        END IF;

        IF emp_salary > 3000 THEN
            SELECT emp_id AS 员工编号, emp_name AS 姓名;
        END IF;
    END LOOP read_loop;

    CLOSE cur;
END&&

DELIMITER ;

- FETCH：每次取一名员工的数据。

- NOT FOUND 处理程序：没有下一行时，把 done 设为 1。

- IF done = 1：数据读完，退出循环。

- IF emp_salary > 3000：符合条件才输出编号和姓名。

注意：这里每位符合条件的员工会单独输出一个结果集。