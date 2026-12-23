// Track eager images, then use window load as the final completion signal.
var scrambleTextSelector = '.coding';

$(function() {
    var $spinner = $('#spinner-wrapper');
    var progress = 0;
    var $eagerImages = $('img').filter(function() {
        return this.getAttribute('loading') !== 'lazy' &&
            (this.getAttribute('src') || this.getAttribute('srcset'));
    });
    var completedImages = 0;

    function setProgress(value) {
        progress = Math.max(progress, Math.min(100, value));
        var displayedValue = Math.round(progress);
        $('#load-process-bar').css('width', displayedValue + '%');
        $('#load-process').attr('aria-valuenow', displayedValue);
        $('#load-process-label').text(displayedValue + '%');
    }

    function trackImage(image) {
        var counted = false;

        function imageFinished() {
            if (counted) {
                return;
            }

            counted = true;
            completedImages += 1;
            setProgress(5 + (completedImages / $eagerImages.length) * 80);
        }

        if (image.complete) {
            imageFinished();
        } else {
            image.addEventListener('load', imageFinished);
            image.addEventListener('error', imageFinished);
        }
    }

    setProgress(5);
    $eagerImages.each(function() {
        trackImage(this);
    });

    $(window).on('load', function() {
        setProgress(100);

        setTimeout(function() {
            $spinner.fadeOut(300, function() {
                $('body').css('overflow', 'auto');
                $(window).trigger('scroll');
            });
        }, 250);
    });
});

$(document).ready(function(){ 

    function cleanupClippyElements(agentsToCleanup) {
        const agents = agentsToCleanup || [];

        agents.forEach(function(agent) {
            try {
                if (agent && typeof agent.stop === 'function') {
                    agent.stop();
                }

                if (agent && typeof agent.hide === 'function') {
                    agent.hide(false, function() {
                        if (agent && agent._el) {
                            agent._el.remove();
                        }
                        if (agent && agent._balloon && agent._balloon._balloon) {
                            agent._balloon._balloon.remove();
                        }
                    });
                } else {
                    if (agent && agent._el) {
                        agent._el.remove();
                    }
                    if (agent && agent._balloon && agent._balloon._balloon) {
                        agent._balloon._balloon.remove();
                    }
                }
            } catch (e) {}
        });

        setTimeout(function() {
            $('.clippy.d-none, .clippy-balloon.d-none').remove();
        }, 400);
    }

    // Mobile Devices notice
    if (navigator.userAgent.match(/(iPod|iPhone|iPad|Android)/)) {
        $('#ios-notice').removeClass('d-none');
        $('.ios-hidden').addClass('d-none');
        $('html').addClass('is-mobile');
    }

    // Initialize Clippy
    $('.clippy-activate-link').on('click',function() {   

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.cdnfonts.com/css/w95fa';
        document.head.appendChild(link);

        let loadedAgents = [];

        $('.clippy-activate-link').hide();

        // Remove all previous Clippy agents, letting the final hide animation finish first
        cleanupClippyElements(loadedAgents);
        loadedAgents = [];

        // List of available agents with key-value pairs (value: displayText)
        const agents = {
            'Clippy': 'Clippy',
            'F1': 'F1',
            'Genie': 'Genie',
            'Genius': 'Genius',
            'Kairu': 'Kairu',
            'Links': 'Links',
            'Merlin': 'Merlin',
            'Monkey King': 'Monkey King',
            'Rocky': 'Rocky',
            'Rover': 'Rover',
            'RsAgent': '瑞星小狮子卡卡'
        };
        const clippySelect = $('.clippy-select');
        const selectElement = $('<select class="clippy-select-option"><option value="">-- Select Agent --</option></select>');

        Object.keys(agents).forEach(function(agentValue) {
            const agentText = agents[agentValue];
            const option = $('<option value="' + agentValue + '">' + agentText + '</option>');
            selectElement.append(option);
        });

        clippySelect.append(selectElement);
        // Add change handler to load the selected agent
        selectElement.on('change', function() {

            const selectedAgent = $(this).val();
            if (selectedAgent) {
                // Remove any existing agents
                cleanupClippyElements(loadedAgents);
                loadedAgents = [];
                // Load the selected agent
                setTimeout(function() {
                    clippy.load(selectedAgent, function(agent){
                        // do anything with the loaded agent
                        
                        // Generate random position using viewport units
                        // const randomLeft = Math.random() * window.innerWidth * 0.8; // 0-80vw
                        // const randomTop = Math.random() * window.innerHeight * 0.8; // 0-80vh

                        // agent.moveTo(randomLeft, randomTop);
                        // agent.moveTo(window.innerWidth * 0.7, window.innerHeight * 0.8);
                        agent.show();
                        agent.speak("Hello! I'm " + agents[selectedAgent] + ".");    
                        agent.animate();                

                        // Add the new agent to the list
                        loadedAgents.push(agent);

                        // Get all animations and create clickable links
                        const animations = agent.animations();
                        const animationsContainer = $('.clippy-animations-select');
                        
                        // Clear existing content
                        animationsContainer.empty();
                        
                        // Loop through animations and create a dropdown select
                        const selectElement = $('<select class="clippy-select-option"><option value="">-- Select Animation --</option></select>');

                        animations.forEach(function(animationName) {
                            const option = $('<option value="' + animationName + '">' + animationName + '</option>');
                            selectElement.append(option);
                        });

                        // Add change handler to play the selected animation
                        selectElement.on('change', function() {
                            const selectedAnimation = $(this).val();
                            if (selectedAnimation) {
                                agent.stop(); // Stop any current animation
                                agent.play(selectedAnimation);
                                // // Optional: reset to default option after playing
                                // $(this).val('');
                            }
                        });

                        // Append to container
                        animationsContainer.append(selectElement);

                    });
                },100);
            }
        });
        // // Pick a random agent
        // const randomAgent = agents[Math.floor(Math.random() * agents.length)];
        // console.log("Loading Clippy agent:", randomAgent);

        // --- Load default agent "Clippy" ---
        selectElement.val('Clippy').trigger('change');

           
    });


    // Start Up Animations
    setTimeout(parallaxFade, 1000);
    setTimeout(headingFade, 2000);
    setTimeout(scrollGifFade, 2000);
    // setTimeout(navFade, 2500);
    // setTimeout(navHide, 3000);

    $('#navcheck').on('change', function() {
        if (this.checked) {
            scrambleTextElements($('#menu').find(scrambleTextSelector).filter(':visible'));
        }
    });

    // Menu Behaviors
    // $('.slide, .slide1, .slide2, .slide3, .content').click(function(){
    //     if( $('#myNavbar').hasClass('navOpened')) {
    //         navHide();
    //     }
    // })

    // $('#menu-button-container').click(function() {
    //     if ( $('#myNavbar').hasClass('navOpened') ) {
    //         navHide();
    //     }
    //     else {
    //         navShow();
    //     }
    // })

    // Language Selection based on URL lang param
    var locale = getURLParameter('lang');
    if (locale == null) {
        locale = navigator.language;
    } 
    if (locale.startsWith('zh')) {
        select_language('zh-CN');
    } else {
        select_language('en');
    }

    // Notes Clicking Show/ Hide
    $('.note-container .note-click').on('click', function() {
        $(this).parent('.note-container').children('.note-body').addClass('animated');
        $(this).parent('.note-container').children('.note-body').addClass('animatedFadeInUp');
        $(this).parent('.note-container').children('.note-body').addClass('fadeInUp');
        if (!$(this).hasClass('note-click-nohide')) {
            $(this).hide();
        }
    });

    // $('.note-container .note-body').on('click', function() {
    //     if ($(this).hasClass('fadeInUp')){
    //         $(this).removeClass('animated');
    //         $(this).removeClass('animatedFadeInUp');
    //         $(this).removeClass('fadeInUp');
    //         $(this).parent('.note-container').children('.note-click').show();
    //     } 
    // });      

    // Galleries
    initLightGalleryOnVisible('#ece-capstone-design', {
        plugins: [lgFullscreen, lgThumbnail],
        speed: 500
    });

    initLightGalleryOnVisible('#ece-lab', {
        plugins: [lgFullscreen, lgThumbnail],
        speed: 500
    });

    // lightGallery(document.getElementById('photo-gallery'),{
    //     plugins: [lgFullscreen],
    //     speed: 500
    // });

    initLightGalleryOnVisible('#karaoke-gallery', {
        plugins: [lgFullscreen, lgVideo],
        speed: 500
    });

    initLightGalleryOnVisible('#skydiving-gallery', {
        plugins: [lgFullscreen, lgThumbnail],
        speed: 500
    });

    // // Karaoke Thank You Note
    // $('.karaoke-link').click(function(){
    //     $('#karaoke-thank-you').animate({'opacity':'1'},2000);;
    // })

    // // Enable horizontal mouse wheel scrolling for .gallery-scroll
    // document.querySelectorAll('.gallery-scroll').forEach(function(el) {
    //     el.addEventListener('wheel', function(e) {
    //         if (e.deltaY !== 0) {
    //             e.preventDefault();
    //             el.scrollLeft += e.deltaY;
    //         }
    //     }, { passive: false });
    // });

    // Add generic click handlers for Left/Right scroll buttons in all .gallery-scroll-container elements
    var scrollAmount = 200; // px per click    
    $('.gallery-scroll-left').on('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var scrollEl = $(this).siblings('.gallery-scroll')[0];
        if (scrollEl) {
            var newScrollLeft = Math.max(0, scrollEl.scrollLeft - scrollAmount);
            scrollEl.scrollTo({ left: newScrollLeft, behavior: 'smooth' });
        }
    });
    $('.gallery-scroll-right').on('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var scrollEl = $(this).siblings('.gallery-scroll')[0];
        if (scrollEl) {
            var maxScroll = scrollEl.scrollWidth - scrollEl.clientWidth;
            var newScrollLeft = Math.min(maxScroll, scrollEl.scrollLeft + scrollAmount);
            scrollEl.scrollTo({ left: newScrollLeft, behavior: 'smooth' });
        }
    });
    

});

var bottom_of_window = $(window).height();
// When Scrolling
$(window).scroll(function () {

    scrollTextFade();

    bottom_of_window = $(window).scrollTop() + $(window).height();

    $('.skillblock').not('.shown').each( function(){

        var top_of_object = $(this).offset().top;
    
        /* If the object is completely visible in the window, fade it it */
        if (bottom_of_window > top_of_object + $(this).outerHeight() / 1.5) {
                const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
                var list = [
                    ['Java',5.625],['Spring',3.4375],['Hibernate',2.8125],['Adobe Photoshop',1.75]
                    ,['JavaScript',2.125],['HTML',2.125],['CSS',2.375]
                    ,['jQuery',2.1875],['SQL',0.6875]
                    ,['Linux',1.4375],['Python',3.375],['JUnit',2.125]
                    ,['JSON',3.5625],['RESTful Web Service',1.4375]
                    ,['Cassandra',1.4375],['XML',0.75]
                    ,['Bootstrap',0.9375],['Unix',0.8125]
                    ,['Angular',0.8125],['node.js',1.5625],['CICD',0.75]
                    ,['Spring MVC',0.75],['Docker',0.75],['Spring Boot',2.125]
                    ,['git',2.125],['Kubernetes',1.4375],['GraphQL',1.125]
                    ,['React',1.125],['API',1.5625],['Spring Data',1.0625]
                    ,['Neo4J',0.9375],['Command Lines',0.75],['Log4J',0.75]
                    ,['MongoDB',0.875],['Oracle',0.8125],['MySQL',0.8125]
                    ,['Spring Security',1.0625],['Spring Web',0.9375]
                    ,['Jenkins',0.75],['Apache Kafka',0.4375]
                    ,['Microcontroller',1.0625],['Design Pattern',0.5]
                    ,['Dependency Injection',0.8125],['Maven',1.5]
                    ,['Gradle',1.125]
                    ,['iPhone screen repair lol',0.125]
                ];
                const processedList = list.map(([text, remSize]) => {
                    return [text, remSize * rootFontSize];
                });
                WordCloud(document.getElementById('skillblock'), { 
                    list: processedList, 
                    color:'rgba(255,255,255,0.3)',
                    backgroundColor: 'transparent',
                    shuffle: true,
                    drawOutOfBound: false,
                    wait: 250,
                    rotateRatio: 0.5,
                    fontFamily:"-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif, Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol, sans-serif",
                    gridSize:20,
                    weightFactor: 2,
                    shape: "square",
                    hover: function(item, dimension, event) {
                            event.target.style.color = 'rgba(255,255,255,1)';
                            event.target.style.transition = 'color 0.3s';
                        
                            // Add mouseout handler to revert color
                            event.target.addEventListener('mouseout', function mouseOutHandler() {
                                event.target.style.color = 'rgba(255,255,255,0.3)';
                                event.target.removeEventListener('mouseout', mouseOutHandler);
                            });
                        }
                    });
                $(this).addClass('shown');
        }
    }); 
    
     $('.content').not('.shown, #page-heading').each( function(){
        var top_of_object = $(this).offset().top;
        
        /* If the object is completely visible in the window, fade it it */
        if( bottom_of_window > top_of_object + $(window).height() / 3 ){    
            scrambleContentText(this);
            $(this).animate({'opacity':'1'}, 200);
            $(this).addClass('shown');
        }
    }); 

});

function select_language(language) {
    $("[lang]").each(function () {
        if ($(this).attr("lang") == language)
            $(this).show();
        else
            $(this).hide();
    });
}

function getURLParameter(sParam) {
    var sPageURL = window.location.search.substring(1);
    var sURLVariables = sPageURL.split('&');

    for (var i = 0; i < sURLVariables.length; i++) {
        var sParameterName = sURLVariables[i].split('=');
        if (sParameterName[0] == sParam) {
            return sParameterName[1];
        }
    }
}

function initLightGalleryOnVisible(selector, options) {
    var galleryElement = document.querySelector(selector);
    if (!galleryElement) return;
    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function(entries, observerInstance) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting || entry.intersectionRatio > 0) {
                    lightGallery(galleryElement, options);
                    observerInstance.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '200px 0px',
            threshold: 0.1
        });
        observer.observe(galleryElement);
    } else {
        lightGallery(galleryElement, options);
    }
}

function parallaxFade() {
    $('.parallax-mirror').animate({'opacity':'1'},1000);
}

function headingFade() {
    $('#page-heading').animate({'opacity':'1'},1000);
}

function scrambleContentText(contentElement) {
    scrambleTextElements($(contentElement).find(scrambleTextSelector).filter(':visible'));
}

function scrambleTextElements($elements) {
    $elements.each(function() {
        scrambleTextElement(this);
    });
}

function scrambleTextElement(element) {
    if ($(element).data('scrambleStarted')) {
        return;
    }

    var walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    var parts = [];
    var totalCharacters = 0;

    while (walker.nextNode()) {
        var node = walker.currentNode;
        var languageElement = node.parentElement.closest('[lang]');
        var textOwner = node.parentElement.closest(scrambleTextSelector);
        if ((languageElement && !$(languageElement).is(':visible')) ||
            (textOwner && textOwner !== element)) {
            continue;
        }

        var characters = Array.from(node.nodeValue);
        if (characters.length) {
            parts.push({ node: node, characters: characters });
            totalCharacters += characters.length;
        }
    }

    if (!totalCharacters) {
        return;
    }

    $(element).data('scrambleStarted', true);
    var startTime = performance.now();
    var duration = 2000;
    // var scrambleCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 !@#$%^&*()_+-=[]{}|;:,.<>?'.split('');

    function renderFrame(timestamp) {
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var revealedCharacters = Math.floor(progress * totalCharacters);
        var characterPosition = 0;

        parts.forEach(function(part) {
            part.node.nodeValue = part.characters.map(function(character) {
                var position = characterPosition++;
                if (/\s/.test(character) || position < revealedCharacters) {
                    return character;
                }
                return Math.random() < 0.5 ? '0' : '1';
                // return scrambleCharacters[Math.floor(Math.random() * scrambleCharacters.length)];
            }).join('');
        });

        if (progress < 1) {
            requestAnimationFrame(renderFrame);
        } else {
            parts.forEach(function(part) {
                part.node.nodeValue = part.characters.join('');
            });
        }
    }

    renderFrame(startTime);
}

function scrollGifFade() {
    scrambleTextElements($('#scroll-down').find(scrambleTextSelector).filter(':visible'));
    $('#scroll-down').animate({'opacity':'1'},1000);
}

// function navFade() {
//     $('#myNavbar').animate({'opacity':'1'},200);
//     $('#menu-button-container').animate({'opacity':'1'},200);
// }

// function navHide() {
//     $('#myNavbar').animate({'left':'-250px'},400);
//     $('#myNavbar').removeClass('navOpened');
//     $('#menu-button-container').animate({"left":"0px"},400);
//     $('#menu-button-img').removeClass("flip");
// }

// function navShow() {
//     $('#myNavbar').addClass('navOpened');
//     $('#myNavbar').animate({'left':'0'},400);
//     $('#menu-button-container').animate({"left":"250px"},400);
//     $('#menu-button-img').addClass("flip");
// }

var scrollTextFaded = false; // Flag to prevent multiple executions

function scrollTextFade() {
    if (scrollTextFaded) return; // Exit early if already executed
    
    const scrollDownElement = $('.scroll-down-text');
    const scrollPosition = $(window).scrollTop();
    
    // Only fade when user actually scrolls past a threshold
    if (scrollPosition > 100 && !scrollDownElement.hasClass('scrolled')) {
        scrollDownElement.addClass('scrolled');
        scrollTextFaded = true; // Set flag to prevent future executions
    }
}



