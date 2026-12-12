<div class="page-heading">
  <h1>Curriculum Vitae</h1>
  <a class="action" href="{{ site.cv_link | relative_url }}" aria-label="View CV as PDF">{% include icon.html name="file" %} PDF</a>
</div>

<div class="cv-section">
  <h2 class="section-heading">Education</h2>
  <ul class="timeline cv-list">
  {% for edu in site.data.cv.education %}
    <li class="cv-item">
      <div class="cv-label">{{ edu.time }}</div>
      <div>
        <div class="cv-item-title">{{ edu.degree }}</div>
        <div class="cv-item-meta">{{ edu.school }}, {{ edu.location }}</div>
        {% if edu.advisor %}<div class="cv-item-sub">Advisor: {{ edu.advisor }}</div>{% endif %}
      </div>
    </li>
  {% endfor %}
  </ul>
</div>

<div class="cv-section">
  <h2 class="section-heading">Awards and Scholarships</h2>
  <ul class="timeline cv-list">
  {% for award in site.data.cv.awards %}
    <li class="cv-item">
      <div class="cv-label">{{ award.year }}</div>
      <div>
        <div class="cv-item-title">{{ award.name }}</div>
        {% if award.org %}<div class="cv-item-meta">{{ award.org }}</div>{% endif %}
      </div>
    </li>
  {% endfor %}
  </ul>
</div>

<div class="cv-section">
  <h2 class="section-heading">Patents</h2>
  <ul class="timeline cv-list">
  {% for patent in site.data.cv.patents %}
    <li class="cv-item">
      <div class="cv-label">{{ patent.number }}</div>
      <div>
        <div class="cv-item-title">{{ patent.title }}</div>
        <div class="cv-item-sub">{{ patent.inventors }}</div>
      </div>
    </li>
  {% endfor %}
  </ul>
</div>

<div class="cv-section">
  <h2 class="section-heading">Competitions</h2>
  <ul class="timeline cv-list">
  {% for comp in site.data.cv.competitions %}
    <li class="cv-item">
      <div class="cv-label">{{ comp.time }}</div>
      <div>
        <div class="cv-item-title">{{ comp.name }}</div>
        <div class="cv-item-meta">{{ comp.award }}</div>
      </div>
    </li>
  {% endfor %}
  </ul>
</div>
<!--
<div class="cv-section">
  <h2 class="section-heading">Skills</h2>
  {% for skill in site.data.cv.skills %}
  <div class="cv-skills-grid">
    <div class="cv-skill-label">{{ skill.category }}</div>
    <div class="cv-skill-value">{{ skill.items }}</div>
  </div>
  {% endfor %}
</div> -->
