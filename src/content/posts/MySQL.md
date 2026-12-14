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
```sql
DELIMITER &&
CREATE PROCEDURE pro_get_emp(IN p_dept_id INT)
BEGIN 
    SELECT id, name, job, salary
     FROM emp
     WHERE dept_id = p_dept_id;
END&&
DELIMITER;
```

- `DELIMITER &&`
把结束符号改为&&

- `CREATE PROCEDURE pro_get_emp(IN p_dept_id INT)`
创建存储过程，参数为p_dept_id，返回该部门下的员工信息

- `BEGIN`
开始存储过程

- `SELECT id, name, job, salary`
查询员工信息

- `FROM emp`
从emp表中查询

- `WHERE dept_id = p_dept_id`
查询该部门下的员工信息

- `END&&`
结束存储过程

- `DELIMITER;`
把结束符号改为分号




创建存储过程，根据输入部门编号，用OUT参数返回该部门人数
```sql
DELIMITER &&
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
```



 
创建存储函数，根据输入姓名返回工资
```sql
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
```

- `RETURNS DECIMAL(10, 2)`
声明返回值为保留两位小数的数值。

- `DECLARE`
声明变量

- `DECIMAL(10,2)`
最多存 10 位数字，其中小数占 2 位，即整数最多 8 位

- `DEFAULT NULL`
初始值为空，表示暂时没有工资数据

- `READS SQL DATA`
针对函数的特殊声明，表示该函数只会读取数据不会修改数据库中的数据




创建一个名为 `func_annual_sal` 的存储函数，根据输入的员工姓名，返回该员工的年薪（工资 × 12）。如果工资为空，返回0。
```sql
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
```

- `IFNULL()`的用法
IFNULL() 函数用于返回第一个非 NULL 值。如果参数是NULL返回第二个数，如果参数都是 NULL，则返回 NULL。




tips：IF语句的用法
```sql
IF ... THEN ...；
ELSEIF ... THEN ...；
ELSE ...；
END IF;
```




创建一个名为 `proc_calc_sum` 的存储过程，使用LOOP循环计算1到100的累加和，并输出结果。
```sql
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
```

- `sum_loop: LOOP`
开启一个名为sum_loop的循环




在员工表 `emp` 上创建一个名为 `trig_emp_delete` 的触发器，当删除员工记录时，自动将被删除的员工信息插入到备份表 `emp_del` 中（假设 `emp_del` 表已存在，结构与 `emp` 相同）。
```sql
DELIMITER &&
CREATE TRIGGER trig_emp_delete
AFTER DELETE ON emp
FOR EACH ROW
BEGIN
    INSERT INTO emp_del (id, name, job, salary, dept_id)
    VALUES (OLD.id, OLD.name, OLD.job, OLD.salary, OLD.dept_id);
END&&
DELIMITER ;
```

- `AFTER DELETE ON emp`：删除员工后执行。

- `FOR EACH ROW`：每删除一行，就执行一次。

- `OLD.字段名`：获取被删除员工原来的数据，插入备份表。




在员工表 `emp` 上创建一个名为 `trig_salary_update` 的触发器，当更新员工工资时，自动记录工资变更日志到 `emp_salary_log` 表（包含员工编号、姓名、旧工资、新工资、变更时间）。
```sql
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
```

- `OLD.salary`：修改前的工资。

- `NEW.salary`：修改后的工资。

- `NOW()`：当前时间。

- `NOT (OLD.salary <=> NEW.salary)`：判断工资是否发生变化，也能处理工资为 NULL 的情况。




创建一个名为 `proc_emp_cursor` 的存储过程，使用游标遍历员工表，将工资大于3000的员工编号和姓名输出。
```sql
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
```

- `FETCH`：每次取一名员工的数据。

- `NOT FOUND` 处理程序：没有下一行时，把 done 设为 1。

- `IF done = 1`：数据读完，退出循环。

- `IF emp_salary > 3000`：符合条件才输出编号和姓名。

注意：这里每位符合条件的员工会单独输出一个结果集。



------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
## 大二上期末考5卷 知识点速记
## -------------------------------------第一套-------------------------------------
## 选择填空判断
- `net start mysql`
启动MySQL服务

- 默认提供用户
root

- insert插入数据
字段名可以省略，值要和表的字段顺序一致
INTO可以省略 
value和values都可以，必须要有一个

- DISTINCT
去重

- WHERE
分组前，筛选记录。

- GROUP BY
分组。

- HAVING
分组后，筛选分组结果。

- ORDER BY
排序。

- %
匹配任意数量的字符，包括 0 个。

- _
匹配恰好 1 个字符

- 交叉连接（CROSS JOIN）
会将 A 表的每一条记录，与 B 表的每一条记录分别组合。
交叉连接算乘法，结果集的记录数 = A 表记录数 * B 表记录数。

- 内连接（INNER JOIN）

- 游标（`CURSOR`）
打开游标：`OPEN 游标名;`
关闭游标：`CLOSE 游标名;`
DECLARE 声明 → OPEN 打开 → FETCH 读取 → CLOSE 关闭。

- 备份。同时备份两个数据库
`mysqldump -uroot -pitcast --databases mydb1 mydb2 > D:/backup.sql`
多个数据库名之间用空格分隔，不能用逗号。
如果不加 --databases，mydb1 会被当作数据库名，mydb2 会被当作该数据库中的表名。

- 数据模型包含3个部分：
数据结构，数据操作，数据约束条件

- 概念数据模型中实体与实体之间的联系
一对一，一对多，多对多

- MySQL 安装目录下的 bin 文件夹存放可执行文件

- `IF NOT EXISTS`
如果表不存在，才创建。`CREATE DATABASE IF NOT EXISTS bms;`

- 小数的表示
浮点数 FLOAT，DOUBLE 保存近似值
定点数 DECIMAL 保存精确值

- 删除表中数据
`DELETE FROM 表名 WHERE 条件;`

- 数据还原
可以用mysql命令和REPLACE命令实现

- 收回指定用户指定权限
`REVOKE`
`REVOKE 权限 FROM 用户名@主机名;`

- 授权指定用户指定权限
`GRANT`
`GRANT 权限 ON 数据库名.表名 TO 用户名@主机名;`

- 自动递增字段
  `AUTO_INCREMENT`
  一个数据表中只能有一个字段设置`AUTO_INCREMENT` 大多数给主键设置




## 简答题
- 简述数据库管理系统的概念及其主要功能
**数据库管理系统（DBMS）**是位于用户与数据库之间的软件，用于建立、使用和维护数据库，并统一管理数据库中的数据。
其主要功能包括：数据定义（定义数据库、表和约束）、数据操纵（增删改查数据）、数据组织与存储管理、事务管理与并发控制、数据安全性与完整性控制，以及备份与恢复。

- 简述事务的ACID特性分别是什么
原子性（Atomicity）：事务中的操作要么全部完成，要么全部不做。
一致性（Consistency）：事务执行前后，数据库都保持满足约束的正确状态。
隔离性（Isolation）：多个事务并发执行时，彼此尽量不受干扰。
持久性（Durability）：事务提交后，结果会被保存；即使系统故障也不会丢失。

- 简述索引的优点和缺点。
**优点：**索引能加快数据查询速度，减少查找数据时需要扫描的记录；也能帮助数据库更快地完成排序和表连接。
**缺点：**索引需要占用额外的存储空间；插入、更新和删除数据时，数据库还要维护索引，因此会增加操作开销。索引过多或设计不合理，也可能降低性能。




## 基础编程题
- 写出创建学生表student的SQL语句，要求包含学号（id，主键，自动增长）、姓名（name，非空）、性别（gender）、年龄（age）、班级（class）。
```sql
CREATE TABLE student (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    gender VARCHAR(10),
    age INT,
    class VARCHAR(10)
)
```

- 写出查询学生表中年龄大于18岁且性别为"男"的所有学生信息的SQL语句。
```sql
SELECT * FROM student WHERE age > 18 AND gender = "男";
```

- 写出将学生表中所有学生的年龄增加1岁的UPDATE语句。
```sql
UPDATE student SET age = age + 1;
```




## 存储过程编程题

- 创建一个存储过程 `sp_student_report`，输入学生学号，输出该学生的：
1. 姓名、院系；
2. 已修课程门数、平均分、最高分、最低分；
3. 若该学生不存在，通过 `SIGNAL SQLSTATE '45000'` 抛出错误信息“学号不存在”。
解答：
```sql
DELIMITER &&
CREATE PROCEDURE sp_student_report(IN p_sno VARCHAR(10))
BEGIN
    DECLARE v_count INT DEFAULT 0;

    SELECT COUNT(*)
    INTO v_count
    FROM student
    WHERE sno = p_sno;

    IF v_count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = '学号不存在';
    END IF;

    SELECT
        st.sname AS '姓名',
        st.sdept AS '院系',
        COUNT(sc.cno) AS '已修课程门数',
        ROUND(AVG(sc.grade), 2) AS '平均分',
        MAX(sc.grade) AS '最高分',
        MIN(sc.grade) AS '最低分'
    FROM student AS st
    LEFT JOIN score AS sc ON st.sno = sc.sno
    WHERE st.sno = p_sno
    GROUP BY st.sno, st.sname, st.sdept;
END&&
DELIMITER ;
```

分析：
- DECLARE v_count INT DEFAULT 0;
声明一个名为 v_count 的局部变量，类型是整数，初始值为 0。它用来暂存查询到的学生数量。DECLARE 要放在 BEGIN 后、其他可执行语句前。

- SELECT COUNT(*) INTO v_count
统计查询结果的行数，并把结果存进变量 v_count。这里的 COUNT(*) 统计符合条件的学生数量；INTO v_count 表示把统计值赋给变量。

- if判断
如果 v_count 等于 0，说明该学生不存在，通过 SIGNAL 抛出错误信息“学号不存在”。

- 查询输入的学号是否在表中存在。至此检验部分完成，开始查询学生信息。

- FROM student AS st
从 student 表查询，并给它取别名 st。后续写 st.sname 就代表 student 表的 sname 字段。
tips：这里查询的原理是 ， SELETE开始查询操作 ，走完后面的条件（FROM，WHERE，LEFT那些）， 再回去读SELETE（）里的数据 ，所以这里取st，sc别名没问题

- LEFT JOIN score AS sc ON st.sno = sc.sno
按学号把学生表和成绩表连接起来，sc 是 score 表的别名。LEFT JOIN 会保留学生信息；即使该学生没有成绩记录，也能查到学生这一行，此时课程数为 0，平均分、最高分和最低分会是 NULL。
也就是用学生表 student 的学号 st.sno，去成绩表 score 中找学号 sc.sno 相同的记录。

- WHERE st.sno = p_sno
只统计输入学号对应的学生。

- 创建成功后，可以这样调用：
CALL sp_student_report('学号');




## 触发器编程题 1
题目：在 `score` 表上创建 `BEFORE INSERT` 触发器 `trg_score_check`，要求：
1. 若插入的 `grade` 小于 0，则自动改为 0；
2. 若 `grade` 大于 100，则自动改为 100；
3. 若 `grade` 为 NULL，则自动改为 0。
说明：使用 `BEFORE INSERT` + `SET NEW.grade` 实现“静默修正”，而不是报错。
解答：
```sql
USE exam_db;
DROP TRIGGER IF EXISTS trg_score_check;
DELIMITER &&
CREATE TRIGGER trg_score_check
BEFORE INSERT ON score
FOR EACH ROW
BEGIN
    IF NEW.grade IS NULL OR NEW.grade < 0 THEN
        SET NEW.grade = 0;
    ELSEIF NEW.grade > 100 THEN
        SET NEW.grade = 100;
    END IF;
END&&
DELIMITER ;
```




## 触发器编程题 2
题目：在 `student` 表上创建 `BEFORE DELETE` 触发器 `trg_student_del`，要求：
1. 删除学生前，先删除该学生在 `score` 表中的所有成绩记录；
2. 防止因外键约束导致删除失败。
说明：`score.sno` 外键引用了 `student.sno`，若不先清理子表，直接删除学生会因外键约束报错；用 `BEFORE DELETE` 触发器先删子表记录即可。
解答：
```sql
USE exam_db;
DROP TRIGGER IF EXISTS trg_student_del;
DELIMITER &&
CREATE TRIGGER trg_student_del
BEFORE DELETE ON student
FOR EACH ROW
BEGIN
    DELETE FROM score
    WHERE sno = OLD.sno;
END&&
DELIMITER ;
```

验证：
```sql
START TRANSACTION;
DELETE FROM student
WHERE sno = 'S01';
-- 这两个查询都应查不到记录
SELECT * FROM student WHERE sno = 'S01';
SELECT * FROM score WHERE sno = 'S01';
ROLLBACK;
```




## ------------------------------第二套-----------------------------------------------、---
## 选择填空判断
- 插入数据
插入数据时不指定字段名，必须要为所有字段添加数据。

- UPDATE
更新数据
ALTER是更新表结构

- ORDER BY排序
默认是升序（ASC）
用（DESC）改成降序

- 内连接查询中，ON用于指定查询的匹配条件
内连接ON -> 匹配条件

- IF NOT EXISTS
EX是TS 哈哈




## 简答题
- 简述数据库系统的组成部分。
数据库系统主要由数据库、数据库管理系统、数据库应用程序和相关人员组成，并由计算机硬件和操作系统提供运行环境。

- 简述内连接查询和外连接查询的区别
内连接（INNER JOIN）只返回两表中满足连接条件的记录。
外连接还会保留指定一侧未匹配的记录，另一侧的字段用 NULL 填充。LEFT JOIN 保留左表，RIGHT JOIN 保留右表。

- 简述视图的优点。
视图可以简化查询，把常用的多表连接或统计封装起来，使用时直接查询视图。视图也可以保护敏感数据，通过权限设置，让用户只看到视图中提供的行和列。




## 存储过程1
创建一个存储过程 
p_get_student_avg
，输入学生学号（IN 参数），输出该学生的姓名（OUT 参数）和平均成绩（OUT 参数）。若该学生不存在，将姓名置为 
'NOT FOUND'
，平均成绩置为 
NULL
。

解答：
DELIMITER &&
CREATE PROCEDURE p_get_student_avg(
IN p_sno VARCHAR(10),
OUT p_sname VARCHAR(20),
OUT p_avg DECIMAL(6,2)
)
BEGIN
IF EXISTE (
    SELECT 1 FROM student WHERE sno = p_sno
) THEN
    SELECT sname INTO p_sname
    FROM student
    WHERE sno = p_sno;

    SELECT AVG(grade) INTO p_avg 
    FROM score
    WHERE sno = p_sno;
ELSE
    SET p_sname = ‘NOT FOUND’;
    SET p_avg = NULL;
END IF;
END&&
DELIMITER ;

- AVG(grade)
直接取平均值

- 关于成绩表grade的整列数据
FOREIGN KEY (sno) REFERENCES student(sno),
FOREIGN KEY (cno) REFERENCES course(cno)
这样实现，比如学号1的123课程的成绩就可以统一放在grade列中。
![alt text](image-16.png)




## 存储过程2
 创建一个存储过程 
p_add_score
，输入学号、课程号和成绩，向 score 表插入一条记录。要求：
1、若学号或课程号不存在，抛出错误提示；
2、若成绩不在 0~100 之间，抛出错误提示；
3、若记录已存在则更新成绩。

解答：
DELIMITER &&

CREATE PROCEDURE p_add_score(
    IN p_sno VARCHAR(10),
    IN p_cno VARCHAR(10),
    IN p_grade DECIMAL(5,1)
)
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM student WHERE sno = p_sno
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = '学号不存在';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM course WHERE cno = p_cno
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = '课程号不存在';
    END IF;

    IF p_grade IS NULL OR p_grade < 0 OR p_grade > 100 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = '成绩不能为空，且必须在0到100之间';
    END IF;

    INSERT INTO score (sno, cno, grade)
    VALUES (p_sno, p_cno, p_grade)
    ON DUPLICATE KEY UPDATE grade = p_grade;
END&&

DELIMITER ;

- SIGNAL：主动抛出异常。

- SQLSTATE '45000'：指定异常类型，45000 是常用的用户自定义异常状态码。

- MESSAGE_TEXT：设置具体的错误提示。

- ON DUPLICATE KEY UPDATE grade = p_grade;
如果插入时发生主键或唯一键冲突（插入的位置已经有了数据），就改为更新已有记录的 grade。




## ------------------------------第三套-----------------------------------------------、
## 选择填空判断
- 隔离
READ UNCOMMITTED
可能脏读 可能不可重复读 可能幻读
允许读取其他事务尚未提交的数据，因此不能避免脏读。
READ COMMITTED
避免脏读 可能不可重复读 可能幻读
只能读取已提交的数据；其他事务提交后，再查可能看到变化。
REPEATABLE READ
避免脏读 避免不可重复读 可能幻读
同一事务里的普通查询通常读取一致的快照。（同一事务两次查询结果相同，即使第二次查询时有别的事务提交了数据）
SERIALIZABLE
全部避免
等级最好，性能最低

- LIMIT 1,4
从第2条开始查询4条记录
1 是偏移量（跳过第一条），4 是返回条数，所以从第 2 条开始查 4 条。

- CASE 是条件控制结构
没有循环

- SELECT func_a()
存储函数可在表达式中调用

- CALL
用来调用存储过程。

- 查询root用户权限
SHOW GRANTS FOR 'root'@'localhost'

-  使用UPDATE语句修改root用户的密码时，操作的表是
mysql.user

- 在命令行窗口中使用mysql命令还原数据时
不需要登录数据库
source命令需要

- 默认自动提交
------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------