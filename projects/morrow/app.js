import { createMusic } from './music.js'

const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const flatLayout = matchMedia('(prefers-reduced-motion: reduce), (max-height: 610px)')
const header = $('.header')
const navToggle = $('.nav-toggle')
const navLinks = all('.header nav a')
const sound = $('.sound')

function navigation(open) {
  header.classList.toggle('expanded', open)
  navToggle.setAttribute('aria-expanded', String(open))
  navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  if (open) requestAnimationFrame(() => navLinks[0].focus({ preventScroll: true }))
}
navToggle.addEventListener('click', () => navigation(!header.classList.contains('expanded')))
document.addEventListener('click', event => {
  if (header.classList.contains('expanded') && !event.target.closest('.nav-toggle')) navigation(false)
})
document.addEventListener('focusin', event => {
  if (header.classList.contains('expanded') && !header.contains(event.target)) navigation(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    navigation(false)
    navToggle.focus()
  }
})

const desktopNav = matchMedia('(min-width: 761px)')
desktopNav.addEventListener('change', event => {
  if (event.matches && header.classList.contains('expanded')) navigation(false)
})

const music = createMusic()
async function setSound(on) {
  sound.classList.toggle('is-playing', on)
  sound.setAttribute('aria-label', on ? 'Sound on. Stop café music' : 'Sound off. Play café music')
  $('.sound-label').textContent = on ? 'Sound on' : 'Sound off'
  if (!on) return music.stop()
  try {
    await music.play()
  } catch {
    sound.classList.remove('is-playing')
    sound.setAttribute('aria-label', 'Retry audio. Play café music')
    $('.sound-label').textContent = 'Retry audio'
    music.stop()
  }
}
sound.addEventListener('click', () => setSound(!sound.classList.contains('is-playing')))
window.addEventListener('pagehide', () => setSound(false))

const localClock = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true
})
function showHours() {
  const now = new Date()
  const hour = (now.getUTCHours() + 5 + (now.getUTCMinutes() >= 30 ? 1 : 0)) % 24
  const open = hour >= 8 && hour < 21
  document.body.classList.toggle('is-open', open)
  for (const label of all('[data-status]')) {
    label.textContent = (open ? 'Open now' : 'Closed') + ' · ' + localClock.format(now)
  }
}
showHours()
setInterval(showHours, 15000)

// The last print is the front of the deck. Keep the old prints in view until
// the incoming one has decoded and settled, even on a fast pass over the list.
const filters = $('.filters')
const categories = all('.filters button')
const lists = categories.map(button => document.getElementById(button.getAttribute('aria-controls')))
const dishes = all('.dish')
const deck = $('.prints')
const glints = all('.glints path')
const dialog = $('.detail')
let currentGroup = 0
let shown = dishes[0]
let request = 0
let hoverTimer
let cleanupTimer
shown.classList.add('previewing')

function positionFilter() {
  const active = categories[currentGroup]
  filters.style.setProperty('--left', active.offsetLeft + 'px')
  filters.style.setProperty('--width', active.offsetWidth + 'px')
}
function trimDeck() {
  while (deck.childElementCount > 3) deck.firstElementChild.remove()
}
async function preview(dish) {
  clearTimeout(hoverTimer)
  const id = ++request
  if (shown === dish) return
  const incoming = new Image()
  incoming.alt = ''
  incoming.src = dish.querySelector('img').src
  try {
    await incoming.decode()
  } catch {
    return // Leave the current photograph in place on a failed request.
  }
  if (id !== request) return

  shown.classList.remove('previewing')
  shown = dish
  shown.classList.add('previewing')
  const rows = [...lists[currentGroup].children]
  const position = rows.indexOf(dish) / Math.max(1, rows.length - 1)
  deck.parentElement.style.setProperty('--lift', (position - .5) * 6 + '%')

  clearTimeout(cleanupTimer)
  deck.append(incoming)
  if (reduce.matches) return trimDeck()
  cleanupTimer = setTimeout(trimDeck, 850)
  glints.forEach((ray, index) => {
    ray.animate([
      { strokeDashoffset: 52, opacity: 0 },
      { strokeDashoffset: 0, opacity: 1 }
    ], { duration: 430, delay: 110 + index * 52, fill: 'backwards', easing: 'ease-out' })
  })
}

function revealList(list) {
  if (reduce.matches) return
  Array.from(list.children).forEach((row, i) => {
    row.animate([
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 410, delay: i * 54, fill: 'backwards', easing: 'cubic-bezier(.2,.75,.2,1)' })
  })
}
function setActive(group, index) {
  group.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
}
categories.forEach((button, group) => button.addEventListener('click', () => {
  if (group === currentGroup) return
  lists[currentGroup].hidden = true
  currentGroup = group
  setActive(categories, group)
  positionFilter()
  const list = lists[group]
  list.hidden = false
  revealList(list)
  preview(list.firstElementChild)
}))
dishes.forEach(dish => {
  const thumb = new Image()
  thumb.alt = ''
  thumb.loading = 'lazy'
  thumb.src = 'assets/' + dish.dataset.photo + '.webp'
  dish.prepend(thumb)
  dish.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return
    clearTimeout(hoverTimer)
    ++request
    hoverTimer = setTimeout(() => preview(dish), 75)
  })
  dish.addEventListener('pointerleave', () => clearTimeout(hoverTimer))
  dish.addEventListener('focus', () => preview(dish))
  dish.addEventListener('click', () => {
    preview(dish)
    const title = dish.querySelector('.dish-name').firstChild.textContent
    $('#item-title').textContent = title
    $('.detail img').src = thumb.src
    $('.detail img').alt = title
    $('.detail .eyebrow').textContent = categories[currentGroup].textContent + ' · ' + dish.querySelector('.price').textContent
    $('.description').textContent = dish.dataset.details
    $('.info').textContent = dish.dataset.info === 'Dairy-free' ? 'Dairy-free' : 'Contains ' + dish.dataset.info.toLowerCase() + '.'
    dialog.showModal()
  })
})
// Warm the small menu photos near the section, outside the opening page load.
const warm = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  warm.disconnect()
  for (const image of all('.dish img')) image.loading = 'eager'
}, { rootMargin: '450px' })
warm.observe($('.menu'))
$('.close').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
})

// Reveal each spread once, without hiding content before JavaScript loads.
if ('IntersectionObserver' in window && !reduce.matches) {
  const enter = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      enter.unobserve(target)
      if (reduce.matches) continue
      if (target.matches('.menu-main')) revealList(lists[currentGroup])
      const stack = target.matches('.stack')
      target.animate([
        { opacity: .1, translate: stack ? '0 14%' : '0 34px', rotate: stack ? '8deg' : '0deg' },
        { opacity: 1, translate: '0 0', rotate: '0deg' }
      ], { duration: stack ? 740 : 560, easing: 'cubic-bezier(.2,.75,.2,1)' })
    }
  }, { threshold: .12 })
  all('.story-copy, .menu-main, .stack, .gallery-head, .visit-info, .signoff').forEach(el => enter.observe(el))
}

// Derive every scene from native scroll position, including reverse scrolling, anchor jumps and resizes.
const hero = $('.hero')
const photo = $('.hero-photo')
const brand = $('.brand')
const story = $('.story')
const prints = all('.story-images img')
const scene = $('.story-scene')
const copy = $('.story-copy')
const stackFrame = $('.stack')
const signoff = $('.signoff')
const frames = all('.film img')
story.classList.add('moving')
const gallery = $('.gallery')
const film = $('.film')
const progress = $('.progress div')
const moments = all('.gallery-controls button')
const sections = navLinks.map(link => $(link.hash))
const clamp = x => Math.max(0, Math.min(1, x))
let positions
let activeSection
let activeMoment
let queued = false
let visualY = window.scrollY
let previousTime = 0
function schedule() {
  if (!queued) requestAnimationFrame(render)
  queued = true
}
function measure() {
  positionFilter()
  const height = scene.offsetHeight
  const compact = innerWidth <= 760
  const next = [height * .07, height * .14]
  const gap = height * (compact ? .045 : .073)
  const layout = prints.map((image, i) => {
    const lane = i % 2
    const top = next[lane]
    const size = image.offsetHeight
    next[lane] += size + gap
    return { top, size, lane }
  })
  positions = {
    height, layout, distances: next.map(end => Math.max(0, end - height)),
    menuTop: $('#menu').offsetTop,
    heroHeight: hero.offsetHeight,
    storyTop: story.offsetTop,
    storyLength: story.offsetHeight - $('.story-scene').offsetHeight,
    galleryTop: gallery.offsetTop,
    galleryLength: gallery.offsetHeight - $('.gallery-window').offsetHeight,
    travel: Math.max(0, film.scrollWidth - (document.documentElement.clientWidth - (parseFloat(getComputedStyle(film).marginLeft) || 0) * 2)),
    offsets: sections.map(section => section.offsetTop)
  }
  story.style.setProperty('--copy-height', copy.offsetHeight + 'px')
  visualY = window.scrollY
  schedule()
}
function render(now) {
  queued = false
  // Damp the artwork only. Scrollbars, links and touch input remain native.
  const actual = window.scrollY
  const dt = Math.min(34, now - previousTime)
  previousTime = now
  visualY += (actual - visualY) * (1 - Math.exp(-dt / 85))
  if (flatLayout.matches || Math.abs(actual - visualY) < .35 || Math.abs(actual - visualY) > innerHeight) visualY = actual
  else schedule()
  const y = visualY
  const { heroHeight, storyTop, storyLength, galleryTop, galleryLength, travel, offsets } = positions
  const cut = actual > heroHeight * .80
  header.classList.toggle('compact', cut)
  sound.classList.toggle('floating', y > 38)
  const selected = offsets.findLastIndex(top => top <= y + innerHeight * .43)
  if (selected !== activeSection) {
    activeSection = selected
    navLinks.forEach((link, i) => {
      if (i === selected) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  if (flatLayout.matches) {
    for (const element of [photo, brand, film, stackFrame, copy, signoff, ...frames, ...prints]) element.style.removeProperty('transform')
    brand.style.removeProperty('opacity')
    return
  }
  if (y <= heroHeight * 1.1) {
    const leave = clamp(y / heroHeight)
    photo.style.transform = 'translateY(' + y * .27 + 'px) scale(' + (1 + leave * .12) + ')'
    brand.style.transform = 'translateY(' + y * .14 + 'px) scale(' + (1 - leave * .17) + ')'
    brand.style.opacity = 1 - clamp(y / heroHeight * 2.3)
  }
  if (y > storyTop - innerHeight * 1.1 && y < storyTop + storyLength + innerHeight * 1.1) {
    const { height, distances, layout } = positions
    const t = clamp((y - storyTop) / storyLength)
    const outside = y - storyTop - storyLength * t
    copy.style.transform = 'scale(' + (1 + .035 * Math.sin(Math.PI * t)) + ')'
    prints.forEach((image, i) => {
      const { top, size, lane } = layout[i]
      const phase = t + (lane ? -.05 : .045) * Math.sin(t * Math.PI * 2)
      const py = top - distances[lane] * phase - outside * .22
      const depth = Math.min(1, Math.abs((py + size / 2) / height - .5) * 2)
      const x = (lane ? 1 : -1) * depth * 6
      image.style.transform = 'translate3d(' + x + '%, ' + py + 'px, 0) scale(' + (1 - depth * .09) + ')'
    })
  }
  const approach = clamp((positions.menuTop - y) / innerHeight)
  stackFrame.style.transform = 'translateY(' + approach * 20 + '%) rotate(' + approach * 9 + 'deg)'
  const closing = clamp((y - galleryTop - galleryLength) / innerHeight)
  signoff.style.transform = 'scale(' + (.86 + .14 * closing) + ')'
  const t = clamp((y - galleryTop) / galleryLength)
  frames.forEach((frame, i) => {
    const distance = Math.min(1, Math.abs(t * 2 - i))
    frame.style.transform = 'scale(' + (1 + distance * .085) + ')'
  })
  film.style.transform = 'translate3d(' + (-travel * t) + 'px,0,0)'
  progress.style.transform = 'translateX(' + t * 200 + '%)'
  const moment = Math.round(t * 2)
  if (moment !== activeMoment) {
    activeMoment = moment
    setActive(moments, moment)
  }
}
moments.forEach((button, index) => button.addEventListener('click', () => {
  window.scrollTo({ top: positions.galleryTop + positions.galleryLength * index / 2, behavior: 'smooth' })
}))
window.addEventListener('scroll', schedule, { passive: true })
new ResizeObserver(measure).observe($('.menu'))
window.addEventListener('resize', measure)
flatLayout.addEventListener('change', measure)
document.fonts.ready.then(measure)
measure()
