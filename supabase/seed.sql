-- Fictional development content only. Never apply to a production project.
set search_path=app,public;
insert into categories(name) values ('Development'),('Data Science'),('Design'),('AI & ML'),('Marketing'),('Cloud'),('Security'),('Programming');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c0','Full Stack Web Development','Development','Rohan Mehta','Beginner',24,2499,3499,string_to_array('HTML,React,Node.js',','),'Build and deploy a responsive web app from front to back. Create an accessible web page with a signup form.','/course-0.webp','published',true,'Recorded',now()-interval '0 days');
insert into modules(id,course,title,position) values('m0a','c0','Getting started',1),('m0b','c0','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l0a','m0a','Introduction to Full Stack Web Development',1,'HTML provides the structure of a page. CSS controls layout and appearance. JavaScript handles interaction.'),
 ('l0b','m0a','Practice: key concepts',2,'Compare HTML with CSS. Write down what each one does and give an example.'),
 ('l0c','m0b','Guided project',1,'Create an accessible web page with a signup form. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q0','c0','Development foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x0','q0','Which concept matches the first example in the introductory lesson?','single',array['HTML']);
insert into question_options(question,label) values('x0','HTML'),('x0','CSS');
insert into assignments(id,course,title,body) values('a0','c0','Development portfolio','Create an accessible web page with a signup form.');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c1','Data Analytics','Data Science','Nisha Rao','Intermediate',16,1999,2999,string_to_array('SQL,Spreadsheets,Dashboards',','),'Transform messy data into decisions with SQL and visualisations. Build a sales dashboard for a fictional bookstore.','/course-1.webp','published',true,'Hybrid',now()-interval '1 days');
insert into modules(id,course,title,position) values('m1a','c1','Getting started',1),('m1b','c1','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l1a','m1a','Introduction to Data Analytics',1,'Use a spreadsheet to inspect rows and remove duplicates. In SQL, SELECT retrieves data from a table.'),
 ('l1b','m1a','Practice: key concepts',2,'Compare SELECT with DELETE. Write down what each one does and give an example.'),
 ('l1c','m1b','Guided project',1,'Build a sales dashboard for a fictional bookstore. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q1','c1','Data Science foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x1','q1','Which concept matches the first example in the introductory lesson?','single',array['SELECT']);
insert into question_options(question,label) values('x1','SELECT'),('x1','DELETE');
insert into assignments(id,course,title,body) values('a1','c1','Data Science portfolio','Build a sales dashboard for a fictional bookstore.');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c2','UI/UX Design','Design','Ananya Nair','Beginner',12,1599,2599,string_to_array('Figma,Prototyping,Research',','),'Design intuitive digital products from research to interactive prototypes. Prototype a travel booking flow in Figma.','/course-2.webp','published',true,'Recorded',now()-interval '2 days');
insert into modules(id,course,title,position) values('m2a','c2','Getting started',1),('m2b','c2','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l2a','m2a','Introduction to UI/UX Design',1,'Start with interviews to understand your users. A wireframe maps structure before a prototype adds interactions.'),
 ('l2b','m2a','Practice: key concepts',2,'Compare Wireframe with Style guide. Write down what each one does and give an example.'),
 ('l2c','m2b','Guided project',1,'Prototype a travel booking flow in Figma. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q2','c2','Design foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x2','q2','Which concept matches the first example in the introductory lesson?','single',array['Wireframe']);
insert into question_options(question,label) values('x2','Wireframe'),('x2','Style guide');
insert into assignments(id,course,title,body) values('a2','c2','Design portfolio','Prototype a travel booking flow in Figma.');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c3','Artificial Intelligence','AI & ML','Kabir Shah','Intermediate',20,2199,3199,string_to_array('Python,Neural networks,Evaluation',','),'Create and evaluate predictive models using Python. Compare two classifiers on a public flower dataset.','/course-3.webp','published',true,'Recorded',now()-interval '3 days');
insert into modules(id,course,title,position) values('m3a','c3','Getting started',1),('m3b','c3','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l3a','m3a','Introduction to Artificial Intelligence',1,'Split data before fitting a model. Training data is used for fitting. The test set is reserved for final evaluation.'),
 ('l3b','m3a','Practice: key concepts',2,'Compare Training data with Test data. Write down what each one does and give an example.'),
 ('l3c','m3b','Guided project',1,'Compare two classifiers on a public flower dataset. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q3','c3','AI & ML foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x3','q3','Which concept matches the first example in the introductory lesson?','single',array['Training data']);
insert into question_options(question,label) values('x3','Training data'),('x3','Test data');
insert into assignments(id,course,title,body) values('a3','c3','AI & ML portfolio','Compare two classifiers on a public flower dataset.');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c4','Python Programming','Programming','Asha Singh','Beginner',8,999,1999,string_to_array('Functions,Lists,Automation',','),'Automate daily tasks with readable Python scripts. Write a reusable expense calculator.','/course-4.webp','published',false,'Recorded',now()-interval '4 days');
insert into modules(id,course,title,position) values('m4a','c4','Getting started',1),('m4b','c4','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l4a','m4a','Introduction to Python Programming',1,'Use def to define a function in Python. A return statement sends a result to the caller.'),
 ('l4b','m4a','Practice: key concepts',2,'Compare def with return. Write down what each one does and give an example.'),
 ('l4c','m4b','Guided project',1,'Write a reusable expense calculator. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q4','c4','Programming foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x4','q4','Which concept matches the first example in the introductory lesson?','single',array['def']);
insert into question_options(question,label) values('x4','def'),('x4','return');
insert into assignments(id,course,title,body) values('a4','c4','Programming portfolio','Write a reusable expense calculator.');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c5','Digital Marketing','Marketing','Neha Verma','Beginner',9,1299,2299,string_to_array('SEO,Campaigns,Content',','),'Plan a digital campaign and measure conversion. Create a search strategy for a local bakery.','/course-5.webp','published',false,'Live',now()-interval '5 days');
insert into modules(id,course,title,position) values('m5a','c5','Getting started',1),('m5b','c5','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l5a','m5a','Introduction to Digital Marketing',1,'SEO helps people discover pages in organic search. PPC is advertising paid per click.'),
 ('l5b','m5a','Practice: key concepts',2,'Compare SEO with PPC. Write down what each one does and give an example.'),
 ('l5c','m5b','Guided project',1,'Create a search strategy for a local bakery. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q5','c5','Marketing foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x5','q5','Which concept matches the first example in the introductory lesson?','single',array['SEO']);
insert into question_options(question,label) values('x5','SEO'),('x5','PPC');
insert into assignments(id,course,title,body) values('a5','c5','Marketing portfolio','Create a search strategy for a local bakery.');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c6','Cybersecurity Fundamentals','Security','Arjun Das','Beginner',6,999,1999,string_to_array('Privacy,MFA,Backups',','),'Protect personal devices and business accounts. Prepare a personal account safety checklist.','/course-6.webp','published',false,'Recorded',now()-interval '6 days');
insert into modules(id,course,title,position) values('m6a','c6','Getting started',1),('m6b','c6','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l6a','m6a','Introduction to Cybersecurity Fundamentals',1,'Multi-factor authentication adds a second check to sign-in. Backups let you restore files after an accident.'),
 ('l6b','m6a','Practice: key concepts',2,'Compare MFA with Backups. Write down what each one does and give an example.'),
 ('l6c','m6b','Guided project',1,'Prepare a personal account safety checklist. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q6','c6','Security foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x6','q6','Which concept matches the first example in the introductory lesson?','single',array['MFA']);
insert into question_options(question,label) values('x6','MFA'),('x6','Backups');
insert into assignments(id,course,title,body) values('a6','c6','Security portfolio','Prepare a personal account safety checklist.');
insert into courses(id,title,category,teacher,level,hours,price,original,skills,description,image,status,featured,format,created_at)
values ('c7','Cloud Computing','Cloud','Priya Roy','Advanced',18,2799,3799,string_to_array('Storage,Networking,Scaling',','),'Plan reliable infrastructure for modern web applications. Diagram a resilient photo sharing service.','/course-7.webp','published',false,'Recorded',now()-interval '7 days');
insert into modules(id,course,title,position) values('m7a','c7','Getting started',1),('m7b','c7','Applied skills',2);
insert into lessons(id,module,title,position,body) values
 ('l7a','m7a','Introduction to Cloud Computing',1,'Object storage holds files such as photos. A load balancer distributes requests across servers.'),
 ('l7b','m7a','Practice: key concepts',2,'Compare Object storage with Load balancer. Write down what each one does and give an example.'),
 ('l7c','m7b','Guided project',1,'Diagram a resilient photo sharing service. Start with a plan, build a first version and document how you tested the result.');
insert into quizzes(id,course,title) values('q7','c7','Cloud foundations');
insert into questions(id,quiz,prompt,kind,answer) values('x7','q7','Which concept matches the first example in the introductory lesson?','single',array['Object storage']);
insert into question_options(question,label) values('x7','Object storage'),('x7','Load balancer');
insert into assignments(id,course,title,body) values('a7','c7','Cloud portfolio','Diagram a resilient photo sharing service.');
insert into bundles(id,title,price) values('b1','Digital Creator Bundle',3999),('b2','Data & AI Bundle',3499);
insert into bundle_courses(bundle,course) values ('b1','c0'),('b1','c2'),('b1','c5'),('b2','c1'),('b2','c3'),('b2','c4');
insert into subscription_plans(id,title,days,price) values('monthly','Monthly All-Access',30,799),('yearly','Yearly All-Access',365,6999);
insert into coupons(code,percent,expires) values('LEARN10',10,now()+interval '1 year');
insert into live_classes(course,title,starts) values ('c1','SQL for business decisions',now()+interval '5 days'),('c5','Measuring a campaign',now()+interval '9 days');
update courses set trailer='/previews/'||id where id ~ '^c[0-7]$';
reset search_path;
