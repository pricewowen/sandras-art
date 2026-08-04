package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.dto.ArtworkBrowseCriteria;
import com.sandrasart.artworkservice.entity.Artwork;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.hibernate.query.criteria.HibernateCriteriaBuilder;
import org.hibernate.query.criteria.JpaExpression;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

// Builds the WHERE clause for GET /artworks, /artworks/facets, and /artworks/search from
// an ArtworkBrowseCriteria, always gating deletedAt IS NULL. Free-text q= only covers
// public catalog columns. Width, height, and diameter are free-text, so size filtering
// casts them to double only when they look numeric, skipping the row otherwise.
public final class ArtworkSpecifications {

    private static final String NUMERIC_PATTERN = "^[0-9]+(\\.[0-9]+)?$";

    // Static utility class, never instantiated.
    private ArtworkSpecifications() {
    }

    // Entry point called from ArtworkService for browse, facets, and search.
    public static Specification<Artwork> matching(ArtworkBrowseCriteria criteria) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            // Soft-deleted rows never appear in browse, facets, or search results.
            predicates.add(cb.isNull(root.get("deletedAt")));

            if (criteria == null) {
                return cb.and(predicates.toArray(new Predicate[0]));
            }

            boolean needsDistinct = !criteria.getMediums().isEmpty()
                    || !criteria.getStyles().isEmpty()
                    || criteria.getQ() != null;
            if (needsDistinct && query != null) {
                query.distinct(true);
            }

            if (criteria.getListing() != null) {
                predicates.add(cb.equal(cb.lower(root.get("listingType")), criteria.getListing().toLowerCase()));
            }
            if (!criteria.getCategories().isEmpty()) {
                predicates.add(categoryIn(cb, root, criteria.getCategories()));
            }
            if (!criteria.getMediums().isEmpty()) {
                predicates.add(materialMatchesAny(cb, root, criteria.getMediums()));
            }
            if (!criteria.getStyles().isEmpty()) {
                predicates.add(styleMatchesAny(cb, root, criteria.getStyles()));
            }
            if (criteria.getShopStatus() != null) {
                predicates.add(cb.equal(cb.lower(root.get("shopStatus")), criteria.getShopStatus().toLowerCase()));
            }
            if (criteria.getMinPrice() != null) {
                predicates.add(cb.ge(root.get("price"), criteria.getMinPrice()));
            }
            if (criteria.getMaxPrice() != null) {
                predicates.add(cb.le(root.get("price"), criteria.getMaxPrice()));
            }
            if (criteria.getFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        root.get("dateCreated"), criteria.getFrom().atStartOfDay()));
            }
            if (criteria.getTo() != null) {
                // Exclusive upper bound at the next midnight so "to" stays inclusive of the whole day.
                predicates.add(cb.lessThan(
                        root.get("dateCreated"), criteria.getTo().plusDays(1).atStartOfDay()));
            }
            if (criteria.getShape() != null) {
                predicates.add(cb.equal(cb.lower(root.get("shape")), criteria.getShape().toLowerCase()));
            }
            if (criteria.getQ() != null) {
                predicates.add(freeTextMatch(cb, root, criteria.getQ()));
            }

            Predicate sizePredicate = sizePredicate(cb, root, criteria);
            if (sizePredicate != null) {
                predicates.add(sizePredicate);
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    // category= means an exact (case-insensitive) match against any of the requested values.
    private static Predicate categoryIn(CriteriaBuilder cb, Root<Artwork> root, List<String> categories) {
        Expression<String> categoryLower = cb.lower(root.get("category"));
        List<Predicate> ors = new ArrayList<>();
        for (String value : categories) {
            ors.add(cb.equal(categoryLower, value.toLowerCase()));
        }
        return cb.or(ors.toArray(new Predicate[0]));
    }

    // medium= matches a material name exactly (case-insensitive), OR across values.
    private static Predicate materialMatchesAny(CriteriaBuilder cb, Root<Artwork> root, List<String> mediums) {
        Join<Object, Object> materials = root.join("materialSet", JoinType.INNER);
        List<Predicate> ors = new ArrayList<>();
        for (String value : mediums) {
            ors.add(cb.equal(cb.lower(materials.get("name")), value.toLowerCase()));
        }
        return cb.or(ors.toArray(new Predicate[0]));
    }

    // style= matches a style name exactly (case-insensitive), OR across values.
    private static Predicate styleMatchesAny(CriteriaBuilder cb, Root<Artwork> root, List<String> styles) {
        Join<Object, Object> styleJoin = root.join("styleSet", JoinType.INNER);
        List<Predicate> ors = new ArrayList<>();
        for (String value : styles) {
            ors.add(cb.equal(cb.lower(styleJoin.get("name")), value.toLowerCase()));
        }
        return cb.or(ors.toArray(new Predicate[0]));
    }

    // q= splits into whitespace tokens; every token must hit at least one searchable field (AND).
    // Public catalog columns only (never deletedAt). Covers title/copy, size, listing/status,
    // price, id, dateCreated forms, and taxonomy tag names.
    private static Predicate freeTextMatch(CriteriaBuilder cb, Root<Artwork> root, String q) {
        String normalized = q.trim().toLowerCase()
                .replace('×', ' ')
                .replace('✕', ' ')
                .replace('✖', ' ')
                .replace('⨯', ' ');
        String[] tokens = normalized.split("\\s+");
        Expression<String> title = cb.lower(root.get("title"));
        Expression<String> description = cb.lower(cb.coalesce(root.get("description"), ""));
        Join<Object, Object> materials = root.join("materialSet", JoinType.LEFT);
        Join<Object, Object> styles = root.join("styleSet", JoinType.LEFT);
        Expression<String> materialName = cb.lower(cb.coalesce(materials.get("name"), ""));
        Expression<String> styleName = cb.lower(cb.coalesce(styles.get("name"), ""));
        Expression<String> category = cb.lower(root.get("category"));
        Expression<String> dimensions = cb.lower(cb.coalesce(root.get("dimensions"), ""));
        Expression<String> width = cb.lower(cb.coalesce(root.get("width"), ""));
        Expression<String> height = cb.lower(cb.coalesce(root.get("height"), ""));
        Expression<String> diameter = cb.lower(cb.coalesce(root.get("diameter"), ""));
        Expression<String> shape = cb.lower(root.get("shape"));
        Expression<String> dimUnit = cb.lower(root.get("dimUnit"));
        Expression<String> listingType = cb.lower(root.get("listingType"));
        Expression<String> shopStatus = cb.lower(cb.coalesce(root.get("shopStatus"), ""));
        Expression<String> status = cb.lower(root.get("status"));
        // id and price are numeric columns; cast to text so LIKE can match typed digits.
        Expression<String> idText = castToString(cb, root.get("id"));
        Expression<String> priceText = castToString(cb, root.get("price"));
        // dateCreated forms mirror frontend dateSearchTokens (ISO, year, month names, US dates).
        Expression<?> dateCreated = root.get("dateCreated");
        Expression<String> dateYmd = cb.function("to_char", String.class, dateCreated, cb.literal("YYYY-MM-DD"));
        Expression<String> dateYear = cb.function("to_char", String.class, dateCreated, cb.literal("YYYY"));
        Expression<String> dateMonthLong = cb.lower(
                cb.function("to_char", String.class, dateCreated, cb.literal("FMMonth")));
        Expression<String> dateMonthShort = cb.lower(
                cb.function("to_char", String.class, dateCreated, cb.literal("Mon")));
        Expression<String> dateDay = cb.function("to_char", String.class, dateCreated, cb.literal("FMDD"));
        Expression<String> dateDayPad = cb.function("to_char", String.class, dateCreated, cb.literal("DD"));
        Expression<String> dateUs = cb.function("to_char", String.class, dateCreated, cb.literal("FMMM/FMDD/YYYY"));
        Expression<String> dateUsPad = cb.function("to_char", String.class, dateCreated, cb.literal("MM/DD/YYYY"));
        Expression<String> dateLongLabel = cb.lower(
                cb.function("to_char", String.class, dateCreated, cb.literal("FMMonth FMDD, YYYY")));
        Expression<String> dateMonthYear = cb.lower(
                cb.function("to_char", String.class, dateCreated, cb.literal("FMMonth YYYY")));
        Expression<String> dateMonYear = cb.lower(
                cb.function("to_char", String.class, dateCreated, cb.literal("Mon YYYY")));
        Expression<String> dateMonthDay = cb.lower(
                cb.function("to_char", String.class, dateCreated, cb.literal("FMMonth FMDD")));
        Expression<String> dateMonDay = cb.lower(
                cb.function("to_char", String.class, dateCreated, cb.literal("Mon FMDD")));

        List<Predicate> andTokens = new ArrayList<>();
        for (String token : tokens) {
            if (token.isBlank()) continue;
            // Dimension separators in "24 x 8" / "24 by 8" are not searchable needles.
            if ("x".equals(token) || "by".equals(token)) continue;
            String pattern = "%" + likeEscape(token) + "%";
            andTokens.add(cb.or(
                    cb.like(title, pattern),
                    cb.like(description, pattern),
                    cb.like(materialName, pattern),
                    cb.like(styleName, pattern),
                    cb.like(category, pattern),
                    cb.like(dimensions, pattern),
                    cb.like(width, pattern),
                    cb.like(height, pattern),
                    cb.like(diameter, pattern),
                    cb.like(shape, pattern),
                    cb.like(dimUnit, pattern),
                    cb.like(listingType, pattern),
                    cb.like(shopStatus, pattern),
                    cb.like(status, pattern),
                    cb.like(idText, pattern),
                    cb.like(priceText, pattern),
                    cb.like(dateYmd, pattern),
                    cb.like(dateYear, pattern),
                    cb.like(dateMonthLong, pattern),
                    cb.like(dateMonthShort, pattern),
                    cb.like(dateDay, pattern),
                    cb.like(dateDayPad, pattern),
                    cb.like(dateUs, pattern),
                    cb.like(dateUsPad, pattern),
                    cb.like(dateLongLabel, pattern),
                    cb.like(dateMonthYear, pattern),
                    cb.like(dateMonYear, pattern),
                    cb.like(dateMonthDay, pattern),
                    cb.like(dateMonDay, pattern)));
        }
        if (andTokens.isEmpty()) {
            // Query was only separators (e.g. "x"). Match nothing rather than return the full catalog.
            return cb.disjunction();
        }
        return cb.and(andTokens.toArray(new Predicate[0]));
    }

    // Expression.as() only relabels the Java type; HibernateCriteriaBuilder.cast emits a real CAST.
    private static Expression<String> castToString(CriteriaBuilder cb, Path<?> column) {
        if (cb instanceof HibernateCriteriaBuilder hibernateCb) {
            @SuppressWarnings("unchecked")
            JpaExpression<?> jpaColumn = (JpaExpression<?>) column;
            return hibernateCb.cast(jpaColumn, String.class);
        }
        return column.as(String.class);
    }

    // Like escape.
    private static String likeEscape(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    // Ports matchesDimensionFilter from apps/frontend/src/lib/browse/matchArtwork.ts.
    // Rectangle pieces may rotate to fit (shorter piece side vs smaller limit, longer vs larger).
    // A single typed side (w or h alone) becomes a max-longest-side limit across every stored side.
    private static Predicate sizePredicate(CriteriaBuilder cb, Root<Artwork> root, ArtworkBrowseCriteria criteria) {
        if (!criteria.hasDimensionFilter()) return null;

        double factor = unitFactor(criteria.getDimUnit());
        Expression<Double> widthIn = dimensionInches(cb, root.get("width"), factor);
        Expression<Double> heightIn = dimensionInches(cb, root.get("height"), factor);
        Expression<Double> diameterIn = dimensionInches(cb, root.get("diameter"), factor);

        boolean circleMode = "circle".equalsIgnoreCase(criteria.getShape())
                || (criteria.getDimDiameter() != null && !"rectangle".equalsIgnoreCase(criteria.getShape()));

        if (circleMode) {
            if (criteria.getDimDiameter() == null) {
                // Shape-only filter (round, no typed size): shape equality predicate already covers this.
                return null;
            }
            double limit = criteria.getDimDiameter() * factor + 0.01;
            Expression<Double> sidesMax = cb.function(
                    "GREATEST", Double.class, diameterIn, widthIn, heightIn);
            // GREATEST ignores nulls and returns NULL only when every side is unmeasurable,
            // which fails the <= comparison and correctly drops non-numeric rows.
            return cb.le(sidesMax, limit);
        }

        boolean hasWidth = criteria.getDimWidth() != null;
        boolean hasHeight = criteria.getDimHeight() != null;
        if (hasWidth && hasHeight) {
            double filterWidthIn = criteria.getDimWidth() * factor;
            double filterHeightIn = criteria.getDimHeight() * factor;
            double limitMin = Math.min(filterWidthIn, filterHeightIn) + 0.01;
            double limitMax = Math.max(filterWidthIn, filterHeightIn) + 0.01;
            Expression<Double> pieceMin = cb.function("LEAST", Double.class, widthIn, heightIn);
            Expression<Double> pieceMax = cb.function("GREATEST", Double.class, widthIn, heightIn);
            return cb.and(cb.le(pieceMin, limitMin), cb.le(pieceMax, limitMax));
        }
        if (hasWidth || hasHeight) {
            double limit = (hasWidth ? criteria.getDimWidth() : criteria.getDimHeight()) * factor + 0.01;
            Expression<Double> sidesMax = cb.function(
                    "GREATEST", Double.class, widthIn, heightIn, diameterIn);
            return cb.le(sidesMax, limit);
        }
        // Shape typed alone with no width/height/diameter: no size constraint to add.
        return null;
    }

    // Converts a filter unit to inches since stored width/height/diameter columns are always inches.
    private static double unitFactor(String unit) {
        if ("cm".equalsIgnoreCase(unit)) return 1.0 / 2.54;
        if ("ft".equalsIgnoreCase(unit)) return 12.0;
        return 1.0;
    }

    // Casts a free-text dimension column to inches, but only when it looks like a plain
    // decimal number. Non-numeric or null values become SQL NULL and drop out of size compares.
    // Postgres CASE short-circuits, so CAST only ever runs on rows that passed the regex guard.
    private static Expression<Double> dimensionInches(CriteriaBuilder cb, Path<String> column, double factor) {
        Predicate isNumeric = cb.and(
                cb.isNotNull(column),
                cb.isTrue(cb.function("textregexeq", Boolean.class, column, cb.literal(NUMERIC_PATTERN))));
        Expression<Double> asDouble = cb.<Double>selectCase()
                .when(isNumeric, castToDouble(cb, column))
                .otherwise(cb.nullLiteral(Double.class));
        return cb.prod(asDouble, factor);
    }

    // Expression.as() only relabels the Java type since Hibernate 6.6; it no longer emits a SQL
    // CAST. HibernateCriteriaBuilder.cast() is needed for a real CAST(text AS double precision).
    private static Expression<Double> castToDouble(CriteriaBuilder cb, Expression<String> column) {
        if (cb instanceof HibernateCriteriaBuilder hibernateCb) {
            @SuppressWarnings("unchecked")
            JpaExpression<String> jpaColumn = (JpaExpression<String>) column;
            return hibernateCb.cast(jpaColumn, Double.class);
        }
        return column.as(Double.class);
    }
}
