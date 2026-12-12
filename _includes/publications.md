<div class="page-heading">
  <h1 id="publications">Publications</h1>
  {% assign all_papers = site.data.publications.main | concat: site.data.preprints.main %}
  {% include paper-filters.html papers=all_papers %}
</div>

{% if site.data.preprints.main.size > 0 %}
<h2 class="section-heading" id="preprints">Preprints</h2>
<ol class="papers" aria-labelledby="preprints">
  {% for paper in site.data.preprints.main %}
    {% include paper.html paper=paper %}
  {% endfor %}
</ol>
{% endif %}

{% if site.data.publications.main.size > 0 %}
<h2 class="section-heading" id="published">Published papers</h2>
<ol class="papers" aria-labelledby="published">
  {% for paper in site.data.publications.main %}
    {% include paper.html paper=paper %}
  {% endfor %}
</ol>
{% endif %}
