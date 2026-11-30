
document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // PORTFOLIO LOADER
    // =========================================

    const loader = document.querySelector("#install-loader");
    const installFill = document.querySelector("#install-fill");
    const installPercent = document.querySelector("#install-percent");
    const installStatus = document.querySelector("#install-status");

    function startLoader() {
        if (!loader) return;

        let progress = 0;

        const messages = [
            "Initializing portfolio...",
            "Loading resources...",
            "Preparing interface...",
            "Establishing connection...",
            "Almost ready..."
        ];

        loader.style.display = "flex";

        const interval = setInterval(function () {
            progress += Math.floor(Math.random() * 5) + 1;
            progress = Math.min(progress, 100);

            if (installFill) installFill.style.width = progress + "%";
            if (installPercent) installPercent.textContent = progress + "%";

            if (installStatus) {
                const messageIndex = Math.min(
                    Math.floor(progress / 20),
                    messages.length - 1
                );

                installStatus.textContent = messages[messageIndex];
            }

            if (progress >= 100) {
                clearInterval(interval);

                setTimeout(function () {
                    loader.classList.add("loader-hidden");

                    setTimeout(function () {
                        loader.style.display = "none";
                    }, 700);

                }, 400);
            }
        }, 45);
    }

    startLoader();


    // =========================================
    // PORTFOLIO NAVIGATION WITH PAGE TRANSITION
    // =========================================

    const navLinks = document.querySelectorAll(".nav-link");
    const pages = document.querySelectorAll(".page");

    let isTransitioning = false;
    let pendingPage = null;

    function updateActiveNav(cleanId) {
        navLinks.forEach(function (link) {
            const isActive = link.getAttribute("href") === "#" + cleanId;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function showPage(pageId, updateHistory = true) {
        const cleanId = pageId.replace("#", "");
        const selectedPage = document.getElementById(cleanId);

        if (!selectedPage || !selectedPage.classList.contains("page")) {
            return;
        }

        const currentPage = document.querySelector(".page.active");

        if (currentPage === selectedPage) return;

        if (isTransitioning) {
            pendingPage = {
                pageId: cleanId,
                updateHistory: updateHistory
            };
            return;
        }

        isTransitioning = true;

        if (updateHistory && window.location.hash !== "#" + cleanId) {
            history.pushState(null, "", "#" + cleanId);
        }

        updateActiveNav(cleanId);

        function finishTransition() {
            if (currentPage) {
                currentPage.classList.remove(
                    "active",
                    "page-leaving"
                );
            }

            selectedPage.classList.add("active", "page-entering");

            window.scrollTo({
                top: 0,
                behavior: "instant"
            });

            revealElements();

            setTimeout(function () {
                selectedPage.classList.remove("page-entering");

                isTransitioning = false;

                if (pendingPage) {
                    const next = pendingPage;
                    pendingPage = null;

                    showPage(next.pageId, next.updateHistory);
                }
            }, 550);
        }

        if (currentPage) {
            currentPage.classList.add("page-leaving");

            setTimeout(finishTransition, 250);
        } else {
            finishTransition();
        }
    }

    document.addEventListener("click", function (event) {
        const link = event.target.closest(".nav-link, .page-link");

        if (!link) return;

        const target = link.getAttribute("href");

        if (!target || !target.startsWith("#")) return;

        const destination = document.getElementById(target.substring(1));

        if (!destination || !destination.classList.contains("page")) {
            return;
        }

        event.preventDefault();
        showPage(target);
    }, true);

    // BROWSER BACK AND FORWARD
    window.addEventListener("popstate", function () {
        showPage(window.location.hash || "#home", false);
    });

    // INITIAL PAGE
    const initialPage = window.location.hash || "#home";
    const initialTarget = document.getElementById(initialPage.substring(1));

    if (initialTarget && initialTarget.classList.contains("page")) {
        showPage(initialPage, false);
    } else {
        showPage("#home", false);
    }



    


    // =========================================
    // REVEAL ANIMATIONS
    // =========================================

    function revealElements() {
        const revealItems = document.querySelectorAll(
            ".page.active .reveal"
        );

        revealItems.forEach(function (item) {
            const position = item.getBoundingClientRect();

            if (position.top < window.innerHeight - 50) {
                item.classList.add("revealed");
            }
        });
    }

    window.addEventListener("scroll", revealElements);
    window.addEventListener("resize", revealElements);

    revealElements();


    // =========================================
    // WELCOME SCREEN / TYPING ANIMATION
    // =========================================

    const welcomeScreen = document.querySelector(".welcome-screen");
    const enterButton = document.querySelector("#enter-button");
    const terminal = document.querySelector("#welcome-terminal");

    const terminalLines = [
        document.querySelector("#terminal-line-1"),
        document.querySelector("#terminal-line-2"),
        document.querySelector("#terminal-line-3"),
        document.querySelector("#terminal-line-4")
    ];

    const terminalMessages = [
        "> INITIALIZING SYSTEM...",
        "> LOADING PORTFOLIO...",
        "> ESTABLISHING CONNECTION...",
        "> ACCESS GRANTED."
    ];

    function typeText(element, text, speed) {
        return new Promise(function (resolve) {
            if (!element) {
                resolve();
                return;
            }

            let index = 0;
            element.textContent = "";

            const typing = setInterval(function () {
                element.textContent += text.charAt(index);
                index++;

                if (index >= text.length) {
                    clearInterval(typing);
                    resolve();
                }
            }, speed);
        });
    }

    function wait(milliseconds) {
        return new Promise(function (resolve) {
            setTimeout(resolve, milliseconds);
        });
    }

    async function enterWebsite() {
        if (!welcomeScreen || !enterButton) return;
        if (enterButton.disabled) return;

        enterButton.disabled = true;

        // Fade in the terminal
        if (terminal) {
            terminal.classList.add("terminal-visible");
        }

        // Allow the fade-in animation to finish
        await wait(800);

        // Start typing terminal messages
        for (let i = 0; i < terminalMessages.length; i++) {

            await typeText(
                terminalLines[i],
                terminalMessages[i],
                35
            );

            await wait(350);
        }

        await wait(700);

        // Hide welcome screen
        welcomeScreen.classList.add("is-leaving");

        setTimeout(function () {
            welcomeScreen.style.display = "none";

            const laceWrapper = document.querySelector("#id-lace-wrapper");

            if (laceWrapper) {
                laceWrapper.classList.add("id-drop-active");
            }

            revealElements();

        }, 800);
    }

    if (enterButton) {
        enterButton.addEventListener("click", enterWebsite);
    }


    // =========================================
    // ID LACE — NON-DRAGGABLE
    // =========================================

    const lace = document.querySelector("#id-lace");

    if (lace) {
        lace.style.cursor = "default";
        lace.style.touchAction = "auto";
        lace.style.userSelect = "none";
    }


    // =========================================
    // SKILLS READER ELEMENTS
    // =========================================

    const skillReader = document.querySelector("#skill-reader");
    const skillReaderTitle = document.querySelector("#skill-reader-title");
    const skillReaderCategory = document.querySelector("#skill-reader-category");
    const skillReaderContent = document.querySelector("#skill-reader-content");
    const skillReaderClose = document.querySelector("#skill-reader-close");


    // =========================================
    // SKILLS READER ARTICLES
    // =========================================

    const skillArticles = {

        html: {
            title: "HTML",
            category: "WEB DEVELOPMENT",
            content: `
                <h3>Introduction to HTML</h3>
                <p>HTML stands for HyperText Markup Language. It is the standard markup language used to create the structure of web pages. It tells the browser how content should be organized and displayed.</p>

                <h3>Common HTML Elements</h3>
                <ul>
                    <li>Headings - define titles and subtitles</li>
                    <li>Paragraphs - display blocks of text</li>
                    <li>Links - connect one page to another</li>
                    <li>Images - display pictures and graphics</li>
                    <li>Lists - organize information</li>
                    <li>Forms - collect user information</li>
                </ul>

                <h3>HTML Document Structure</h3>
                <p>A standard HTML document contains a DOCTYPE declaration, an HTML element, a head section, and a body section. The head contains page information, while the body contains visible content.</p>

                <h3>Why HTML Is Important</h3>
                <p>HTML provides the foundation of every website. It gives browsers a standard way to understand the structure of web content.</p>

                <h3>My Learning Journey</h3>
                <p>I am learning how to structure web pages using HTML elements, headings, paragraphs, links, images, and semantic tags. I use HTML as the foundation of my front-end development projects.</p>
            `
        },

        css: {
            title: "CSS",
            category: "WEB DEVELOPMENT",
            content: `
                <h3>Introduction to CSS</h3>
                <p>CSS stands for Cascading Style Sheets. It is used to control the appearance and layout of HTML elements. CSS makes websites more attractive, organized, and responsive.</p>

                <h3>Common CSS Properties</h3>
                <ul>
                    <li>Color - changes text color</li>
                    <li>Background - sets background colors or images</li>
                    <li>Font-size - controls text size</li>
                    <li>Margin - creates space outside elements</li>
                    <li>Padding - creates space inside elements</li>
                    <li>Display - controls element layout</li>
                    <li>Position - controls element positioning</li>
                </ul>

                <h3>CSS Layout Systems</h3>
                <p>Flexbox and CSS Grid are two important layout systems. Flexbox is useful for arranging items in one direction, while Grid is useful for creating rows and columns.</p>

                <h3>Responsive Design</h3>
                <p>Responsive design allows websites to adapt to different screen sizes. CSS media queries help developers adjust layouts for computers, tablets, and mobile devices.</p>

                <h3>Why CSS Is Important</h3>
                <p>CSS separates the visual design from the structure of a website. It helps create consistent layouts, readable content, and better user experiences.</p>

                <h3>My Learning Journey</h3>
                <p>I am exploring colors, spacing, layouts, animations, transitions, and responsive design to improve the appearance of my websites.</p>
            `
        },

        javascript: {
            title: "JavaScript",
            category: "PROGRAMMING",
            content: `
                <h3>Introduction to JavaScript</h3>
                <p>JavaScript is a programming language that adds functionality and interactivity to websites. It allows web pages to respond to user actions and update content dynamically.</p>

                <h3>Important JavaScript Concepts</h3>
                <ul>
                    <li>Variables - store information</li>
                    <li>Data Types - define kinds of values</li>
                    <li>Functions - organize reusable instructions</li>
                    <li>Conditions - make decisions in programs</li>
                    <li>Loops - repeat instructions</li>
                    <li>Arrays - store collections of values</li>
                    <li>Objects - organize related information</li>
                    <li>Events - respond to user interactions</li>
                </ul>

                <h3>DOM Manipulation</h3>
                <p>The Document Object Model, or DOM, represents the structure of a web page. JavaScript can use the DOM to change text, styles, attributes, and HTML elements.</p>

                <h3>Why JavaScript Is Important</h3>
                <p>JavaScript makes websites interactive. It can control menus, forms, animations, buttons, and many other website features.</p>

                <h3>My Learning Journey</h3>
                <p>I am learning how to use JavaScript to add functionality to my projects. I practice using variables, functions, conditions, events, and DOM manipulation.</p>
            `
        },

        java: {
            title: "Java",
            category: "PROGRAMMING",
            content: `
                <h3>Introduction to Java</h3>
                <p>Java is a high-level, object-oriented programming language designed to be portable across different platforms. It is commonly used for desktop applications, enterprise systems, and Android development.</p>

                <h3>Basic Java Concepts</h3>
                <ul>
                    <li>Variables - store data</li>
                    <li>Data Types - define the type of data</li>
                    <li>Operators - perform calculations and comparisons</li>
                    <li>Conditional Statements - control program decisions</li>
                    <li>Loops - repeat instructions</li>
                    <li>Arrays - store multiple values</li>
                    <li>Methods - organize reusable code</li>
                    <li>Classes and Objects - support object-oriented programming</li>
                </ul>

                <h3>Java Development Tools</h3>
                <p>The Java Development Kit (JDK) provides tools needed to develop and run Java programs. Developers can use code editors and integrated development environments to write and manage Java projects.</p>

                <h3>Why Java Is Important</h3>
                <p>Java is used in many software systems because of its portability, object-oriented features, and large ecosystem of development tools.</p>

                <h3>My Learning Journey</h3>
                <p>I am practicing Java programming by creating simple programs, using conditional statements, working with arrays, and developing menu-based projects.</p>
            `
        },

        vscode: {
            title: "Visual Studio Code",
            category: "DEVELOPMENT TOOLS",
            content: `
                <h3>Introduction to Visual Studio Code</h3>
                <p>Visual Studio Code, also known as VS Code, is a source-code editor developed by Microsoft. It supports many programming languages and provides tools that help developers write and organize code.</p>

                <h3>Important Features</h3>
                <ul>
                    <li>Syntax highlighting</li>
                    <li>Code completion</li>
                    <li>Extensions</li>
                    <li>Integrated terminal</li>
                    <li>Debugging support</li>
                    <li>File and folder management</li>
                    <li>Source control integration</li>
                </ul>

                <h3>Extensions</h3>
                <p>Extensions add extra functionality to VS Code. Developers can install extensions for programming languages, formatting, themes, debugging, and productivity.</p>

                <h3>Why VS Code Is Important</h3>
                <p>VS Code provides a flexible environment for writing, editing, testing, and managing code.</p>

                <h3>My Learning Journey</h3>
                <p>I use Visual Studio Code to create and manage my HTML, CSS, JavaScript, and other programming projects.</p>
            `
        },

        github: {
            title: "GitHub",
            category: "DEVELOPMENT TOOLS",
            content: `
                <h3>Introduction to GitHub</h3>
                <p>GitHub is a platform used by developers to store, manage, and share code. It uses Git, a version control system that tracks changes made to files and projects.</p>

                <h3>Important GitHub Concepts</h3>
                <ul>
                    <li>Repository - stores project files</li>
                    <li>Commit - records changes</li>
                    <li>Branch - allows separate development work</li>
                    <li>Push - uploads local changes</li>
                    <li>Pull - retrieves updates</li>
                    <li>Pull Request - proposes changes for review</li>
                </ul>

                <h3>Version Control</h3>
                <p>Version control helps developers track project history, review changes, and work on different versions of a project.</p>

                <h3>Why GitHub Is Important</h3>
                <p>GitHub helps developers collaborate, organize projects, share code, and maintain a history of their work.</p>

                <h3>My Learning Journey</h3>
                <p>I am exploring GitHub as a way to manage and share my coding projects. Learning how repositories and version control work helps me understand how developers organize and maintain software projects.</p>
            `
        },

        itsupport: {
            title: "IT Support",
            category: "INFORMATION TECHNOLOGY",
            content: `
                <h3>Introduction to IT Support</h3>
                <p>IT Support refers to the technical assistance provided to users who experience problems with computers, software, hardware, networks, and other technology systems. Its purpose is to help keep devices and systems working properly.</p>

                <h3>Common Responsibilities</h3>
                <ul>
                    <li>Basic computer troubleshooting</li>
                    <li>Operating system installation and configuration</li>
                    <li>Software installation and updates</li>
                    <li>Hardware inspection and maintenance</li>
                    <li>Basic network connectivity troubleshooting</li>
                    <li>Providing technical assistance to users</li>
                </ul>

                <h3>Important Skills</h3>
                <p>IT Support requires problem-solving, patience, communication, attention to detail, and an understanding of computer hardware and software.</p>

                <h3>Computer Hardware and Software</h3>
                <p>IT Support professionals need to understand basic computer components, operating systems, applications, and how these parts work together.</p>

                <h3>Networking Basics</h3>
                <p>Basic networking knowledge helps IT Support professionals understand internet connectivity, local networks, IP addresses, routers, and common connection problems.</p>

                <h3>Why IT Support Is Important</h3>
                <p>Computers and technology are used in schools, businesses, offices, and many other environments. IT Support helps users resolve technical issues and maintain reliable systems.</p>

                <h3>My Learning Journey</h3>
                <p>I am interested in learning more about computer systems, operating systems, hardware components, networking, and troubleshooting. My experience exploring Windows and Kali Linux has also encouraged me to understand how computer systems work and how technical problems can be approached systematically.</p>
            `
        }

    };


    // =========================================
    // OPEN SKILL READER
    // =========================================

    function openSkill(skillName) {
        const article = skillArticles[skillName];

        if (!article || !skillReader) return;

        if (skillReaderTitle) {
            skillReaderTitle.textContent = article.title;
        }

        if (skillReaderCategory) {
            skillReaderCategory.textContent = article.category;
        }

        if (skillReaderContent) {
            skillReaderContent.innerHTML = article.content;
        }

        skillReader.hidden = false;
        skillReader.setAttribute("aria-hidden", "false");

        document.body.classList.add("skill-reader-open");

        if (skillReaderClose) {
            skillReaderClose.focus();
        }
    }


    // =========================================
    // SKILL CARD BUTTONS
    // =========================================

    const skillCards = document.querySelectorAll(
        ".skill-card[data-skill]"
    );

    skillCards.forEach(function (card) {
        const skillName = card.getAttribute("data-skill");

        card.addEventListener("click", function (event) {
            if (event.target.closest("button")) return;
            openSkill(skillName);
        });

        const readButton = card.querySelector(".skill-read-button");

        if (readButton) {
            readButton.addEventListener("click", function (event) {
                event.preventDefault();
                event.stopPropagation();

                openSkill(skillName);
            });
        }
    });


    // =========================================
    // CLOSE SKILL READER
    // =========================================

    function closeSkillReader() {
        if (!skillReader) return;

        skillReader.hidden = true;
        skillReader.setAttribute("aria-hidden", "true");

        document.body.classList.remove("skill-reader-open");
    }

    if (skillReaderClose) {
        skillReaderClose.addEventListener("click", closeSkillReader);
    }

    if (skillReader) {
        skillReader.addEventListener("click", function (event) {
            if (event.target === skillReader) {
                closeSkillReader();
            }
        });
    }


    // =========================================
    // CERTIFICATE LIGHTBOX
    // =========================================

    const certificateButton = document.querySelector("#certificate-button");
    const certificateLightbox = document.querySelector("#certificate-lightbox");
    const certificateClose = document.querySelector("#certificate-close");

    function openCertificate() {
        if (!certificateLightbox) return;

        certificateLightbox.hidden = false;
        certificateLightbox.classList.add("active");
        certificateLightbox.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";
    }

    function closeCertificate() {
        if (!certificateLightbox) return;

        certificateLightbox.classList.remove("active");
        certificateLightbox.hidden = true;
        certificateLightbox.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";
    }

    if (certificateButton) {
        certificateButton.addEventListener("click", openCertificate);
    }

    if (certificateClose) {
        certificateClose.addEventListener("click", closeCertificate);
    }

    if (certificateLightbox) {
        certificateLightbox.addEventListener("click", function (event) {
            if (event.target === certificateLightbox) {
                closeCertificate();
            }
        });
    }


    // =========================================
    // CONTACT FORM FEEDBACK
    // =========================================

    const contactForm = document.querySelector("#contact-form");
    const formNote = document.querySelector("#form-note");

    if (contactForm) {
        contactForm.addEventListener("submit", function () {
            if (formNote) {
                formNote.textContent = "Sending your message...";
            }
        });
    }


    // =========================================
    // FOOTER YEAR
    // =========================================

    const yearElement = document.querySelector("#current-year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // =========================================
    // KEYBOARD CONTROLS
    // =========================================

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeSkillReader();
            closeCertificate();
        }

    });

});
